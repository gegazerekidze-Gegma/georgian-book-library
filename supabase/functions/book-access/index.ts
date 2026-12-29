import { createClient } from "npm:@supabase/supabase-js@^2";
import { PDFDocument } from "npm:pdf-lib@1.17.1";
import { corsHeaders } from "npm:@supabase/supabase-js@^2/cors";

function isMissingDownloadPdfColumn(error: { code?: string; message?: string; details?: string }) {
  const message = `${error?.message || ""} ${error?.details || ""}`.toLowerCase();
  return (error?.code === "42703" || error?.code === "PGRST204") &&
    message.includes("download_file_path");
}

function isMissingOnlineReadingColumn(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("online_reading_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

function isMissingOnlineReadingScheduleColumn(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return ["online_reading_schedule_enabled", "online_reading_starts_at"].some(column => message.includes(column)) &&
    (error?.code === "42703" || error?.code === "PGRST204" ||
      message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find"));
}

function getTbilisiDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone:"Asia/Tbilisi", year:"numeric", month:"2-digit", day:"2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type,part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isMissingPreviewColumn(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("preview_enabled") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

function isMissingMaintenanceColumn(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return error?.code === "42703" || error?.code === "PGRST204" ||
    (message.includes("maintenance_mode") &&
      (message.includes("does not exist") || message.includes("schema cache") || message.includes("could not find")));
}

function isMissingDownloadRequestsTable(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  return (error?.code === "42P01" || error?.code === "PGRST205") &&
    (message.includes("download_requests") || message.includes("relation"));
}

function isMissingUserBlockColumns(error: { code?: string; message?: string; details?: string }) {
  const message = String(error?.message || "").toLowerCase();
  const details = String(error?.details || "").toLowerCase();
  return (error?.code === "42703" || error?.code === "PGRST204") &&
    (message.includes("is_blocked") || message.includes("blocked_until") ||
      details.includes("is_blocked") || details.includes("blocked_until"));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { bookId, action, requestId } = await req.json();
    if (requestId != null && (typeof requestId !== "string" || !/^[0-9a-f-]{36}$/i.test(requestId))) {
      return new Response(JSON.stringify({ error: "Invalid download request ID" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (typeof bookId !== "string" || !/^[0-9a-f-]{36}$/i.test(bookId)) {
      return new Response(JSON.stringify({ error: "Invalid book ID" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (action !== "read" && action !== "download") {
      return new Response(JSON.stringify({ error: "Action must be read or download" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const secretsRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
    const secretKey = secretsRaw
      ? JSON.parse(secretsRaw).default
      : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !secretKey) throw new Error("Server configuration is missing");

    // Privileged key is used only inside this server-side Edge Function.
    const admin = createClient(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // A valid signed-in account is required for every book-file request.
    const authHeader = req.headers.get("Authorization") || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "");
    if (!accessToken || accessToken === authHeader) {
      return new Response(JSON.stringify({ error: "Please sign in to access books" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    const { data: authData, error: authError } = await admin.auth.getUser(accessToken);
    if (authError || !authData?.user) {
      return new Response(JSON.stringify({ error: "Your session is invalid or expired" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    const requesterId = authData.user.id;
    // Book-reading entitlements apply to administrators too. Website administration
    // remains governed separately by admin_users and the manage-users function.
    type RequesterAccess = {
      online_reading_enabled?: boolean | null;
      download_enabled?: boolean | null;
      is_blocked?: boolean | null;
      blocked_until?: string | null;
    };
    let requesterAccess: RequesterAccess | null = null;
    const fullAccessResult = await admin.from("user_access")
      .select("online_reading_enabled, download_enabled, is_blocked, blocked_until")
      .eq("user_id", requesterId).maybeSingle();

    requesterAccess = fullAccessResult.data as RequesterAccess | null;
    if (fullAccessResult.error && isMissingUserBlockColumns(fullAccessResult.error)) {
      // Older databases may not yet have the optional blocking columns.
      // Keep book reading/download permissions working while treating the
      // missing block fields as "not blocked". Once the migration is applied,
      // the full block check above is used automatically.
      const legacyAccessResult = await admin.from("user_access")
        .select("online_reading_enabled, download_enabled")
        .eq("user_id", requesterId).maybeSingle();
      if (legacyAccessResult.error) throw legacyAccessResult.error;
      requesterAccess = legacyAccessResult.data
        ? { ...legacyAccessResult.data, is_blocked: false, blocked_until: null }
        : null;
    } else if (fullAccessResult.error) {
      throw fullAccessResult.error;
    }

    const activeBlock = requesterAccess?.is_blocked === true &&
      (!requesterAccess.blocked_until || Date.parse(requesterAccess.blocked_until) > Date.now());
    if (activeBlock) {
      return new Response(JSON.stringify({ error: "Your account is temporarily blocked" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const { data: adminRecord, error: adminRecordError } = await admin.from("admin_users")
      .select("user_id")
      .eq("user_id", requesterId)
      .maybeSingle();
    if (adminRecordError) throw adminRecordError;
    const requesterIsAdmin = Boolean(adminRecord);

    let includeDownloadPdfPath = true;
    let includeBookOnlineReading = true;
    let includeOnlineReadingSchedule = true;
    const fetchBook = () => admin.from("books")
      .select([
        "file_path, is_published, download_enabled",
        includeDownloadPdfPath ? "download_file_path" : null,
        includeBookOnlineReading ? "online_reading_enabled" : null,
        includeOnlineReadingSchedule ? "online_reading_schedule_enabled, online_reading_starts_at" : null,
      ].filter(Boolean).join(","))
      .eq("id", bookId)
      .maybeSingle();
    let { data: book, error: bookError } = await fetchBook();

    for (let attempt = 0; bookError && attempt < 3; attempt++) {
      if (includeOnlineReadingSchedule && isMissingOnlineReadingScheduleColumn(bookError)) {
        includeOnlineReadingSchedule = false;
      } else if (includeDownloadPdfPath && isMissingDownloadPdfColumn(bookError)) {
        includeDownloadPdfPath = false;
      } else if (includeBookOnlineReading && isMissingOnlineReadingColumn(bookError)) {
        includeBookOnlineReading = false;
      } else {
        break;
      }
      ({ data: book, error: bookError } = await fetchBook());
    }
    if (bookError) throw bookError;
    if (!book || !book.is_published || !book.file_path) {
      return new Response(JSON.stringify({ error: "Book is not available" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    let { data: settings, error: settingsError } = await admin
      .from("site_settings")
      .select("downloads_enabled, online_reading_enabled, preview_enabled, maintenance_mode")
      .eq("id", true)
      .single();

    if (settingsError && (
      isMissingOnlineReadingColumn(settingsError) ||
      isMissingPreviewColumn(settingsError) ||
      isMissingMaintenanceColumn(settingsError)
    )) {
      // Compatibility with a database that has not yet received all settings migrations.
      const legacy = await admin.from("site_settings")
        .select("downloads_enabled, online_reading_enabled")
        .eq("id", true)
        .single();

      if (legacy.error && isMissingOnlineReadingColumn(legacy.error)) {
        const oldest = await admin.from("site_settings")
          .select("downloads_enabled")
          .eq("id", true)
          .single();
        if (oldest.error) throw oldest.error;
        settings = oldest.data;
      } else {
        if (legacy.error) throw legacy.error;
        settings = legacy.data;
      }
      settingsError = null;
    }
    if (settingsError) throw settingsError;

    if (settings?.maintenance_mode === true && !requesterIsAdmin) {
      return new Response(JSON.stringify({ error: "The library is temporarily unavailable for maintenance" }), {
        status: 503,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    let approvedBookDownloadRequest = false;
    if (action === "download" && !requesterIsAdmin) {
      // Match the exact request ID sent by the signed-in user's book page,
      // while still checking ownership, book ID and approved status server-side.
      // When no ID is supplied (e.g. a normal download entitlement), inspect
      // the user's latest request for this book.
      let requestQuery = admin.from("download_requests")
        .select("id,status")
        .eq("user_id", requesterId)
        .eq("book_id", bookId);
      if (requestId) {
        requestQuery = requestQuery.eq("id", requestId);
      } else {
        requestQuery = requestQuery.order("created_at", { ascending: false });
      }
      const { data: matchingRequest, error: requestError } = await requestQuery
        .limit(1)
        .maybeSingle();
      if (requestError && !isMissingDownloadRequestsTable(requestError)) throw requestError;
      approvedBookDownloadRequest = matchingRequest?.status === "approved";
      if (requestId && !approvedBookDownloadRequest) {
        return new Response(JSON.stringify({
          error: "ამ წიგნის ჩამოტვირთვის მოთხოვნა დამტკიცებულად ვერ დადასტურდა. განაახლე წიგნის გვერდი და გადაამოწმე მოთხოვნის სტატუსი.",
        }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
        });
      }
    }

    if (action === "read" && requesterAccess?.online_reading_enabled !== true) {
      return new Response(JSON.stringify({ error: "Your account does not have online reading permission" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    const scheduledOnlineReading = book.online_reading_schedule_enabled === true;
    const scheduleStartDate = String(book.online_reading_starts_at || "").trim();
    const scheduledOnlineReadingActive = scheduledOnlineReading &&
      /^\\d{4}-\\d{2}-\\d{2}$/.test(scheduleStartDate) &&
      scheduleStartDate <= getTbilisiDateKey();

    if (action === "read" &&
        (settings?.online_reading_enabled === false ||
          (scheduledOnlineReading ? !scheduledOnlineReadingActive : book.online_reading_enabled === false))) {
      return new Response(JSON.stringify({ error: "Online reading is disabled" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (action === "download" &&
        requesterAccess?.download_enabled !== true && !approvedBookDownloadRequest) {
      return new Response(JSON.stringify({ error: "Your account does not have download permission" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }
    if (action === "download" &&
        ((!settings?.downloads_enabled && !approvedBookDownloadRequest) ||
          (!requesterIsAdmin && !book.download_enabled && !approvedBookDownloadRequest))) {
      return new Response(JSON.stringify({ error: "Downloads are disabled" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    const regularDownloadPermission = requesterAccess?.download_enabled === true &&
      (requesterIsAdmin || book.download_enabled === true);
    if (action === "download" && approvedBookDownloadRequest &&
        !book.download_file_path && !regularDownloadPermission) {
      return new Response(JSON.stringify({ error: "The approved PDF version has not been uploaded yet" }), {
        status: 409, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    // A per-book approved request must always deliver its dedicated PDF,
    // even when global downloads are disabled. Never substitute the original
    // EPUB/PDF for an approved per-book PDF request.
    const approvedPdfRequired = action === "download" && approvedBookDownloadRequest;
    let accessPath = action === "download" && book.download_file_path
      ? book.download_file_path
      : approvedPdfRequired ? "" : book.file_path;

    // When preview mode is on, create a real five-page PDF derivative on the server.
    // The visitor receives a signed URL to the derivative, never the original PDF.
    if (action === "read" && settings?.preview_enabled === true &&
        String(book.file_path).toLowerCase().endsWith(".pdf")) {
      const { data: originalFile, error: originalError } = await admin.storage
        .from("book-files")
        .download(book.file_path);
      if (originalError || !originalFile) {
        throw originalError ?? new Error("Could not load the original PDF");
      }

      const originalBytes = new Uint8Array(await originalFile.arrayBuffer());
      const sourcePdf = await PDFDocument.load(originalBytes);
      const previewPdf = await PDFDocument.create();
      const pagesToCopy = Math.min(5, sourcePdf.getPageCount());
      if (pagesToCopy < 1) throw new Error("The PDF has no pages");

      const copiedPages = await previewPdf.copyPages(
        sourcePdf,
        Array.from({ length: pagesToCopy }, (_, index) => index),
      );
      copiedPages.forEach((page) => previewPdf.addPage(page));
      const previewBytes = await previewPdf.save();

      const previewPath = `previews/${bookId}/five-page-preview.pdf`;
      const { error: uploadPreviewError } = await admin.storage
        .from("book-files")
        .upload(previewPath, new Blob([previewBytes], { type: "application/pdf" }), {
          contentType: "application/pdf",
          upsert: true,
        });
      if (uploadPreviewError) throw uploadPreviewError;

      accessPath = previewPath;
    }

    let signResult = accessPath
      ? await admin.storage.from("book-files")
          .createSignedUrl(accessPath, 60, { download: action === "download" })
      : { data: null, error: new Error("No dedicated PDF path is configured") };
    let signed = signResult.data;
    let signError = signResult.error;

    // Recover a missing or stale dedicated-PDF database path by searching only
    // folders belonging to this exact book. This also works when the DB column
    // is empty but an approved request exists. Never search other books.
    if (action === "download" &&
        (approvedBookDownloadRequest || Boolean(book.download_file_path)) &&
        (signError || !signed?.signedUrl)) {
      const candidateFolders = [
        `books/${bookId}/downloads`,
        `downloads/${bookId}`,
      ];
      for (const folder of candidateFolders) {
        const { data: objects, error: listError } = await admin.storage
          .from("book-files")
          .list(folder, {
            limit: 100,
            offset: 0,
            sortBy: { column: "created_at", order: "desc" },
          });
        if (listError) {
          console.warn("Could not inspect dedicated PDF folder:", folder, listError.message);
          continue;
        }

        const pdfObjects = (objects || []).filter((item) =>
          item?.id && String(item.name || "").toLowerCase().endsWith(".pdf")
        );
        for (const item of pdfObjects) {
          const candidatePath = `${folder}/${item.name}`;
          const candidate = await admin.storage
            .from("book-files")
            .createSignedUrl(candidatePath, 60, { download: true });
          if (candidate.error || !candidate.data?.signedUrl) continue;

          accessPath = candidatePath;
          signed = candidate.data;
          signError = null;
          const { error: repairError } = await admin.from("books")
            .update({ download_file_path: candidatePath })
            .eq("id", bookId);
          if (repairError) {
            console.warn("Could not repair the dedicated PDF path:", repairError.message);
          } else {
            console.info("Repaired the dedicated PDF path for book:", bookId);
          }
          break;
        }
        if (!signError && signed?.signedUrl) break;
      }
    }

    if (approvedPdfRequired && (!signed?.signedUrl || signError)) {
      console.error("Approved per-book PDF was not found in Storage", {
        bookId,
        requesterId,
        configuredDownloadPath: book.download_file_path || null,
        searchedFolders: [`books/${bookId}/downloads`, `downloads/${bookId}`],
        storageError: signError?.message || null,
      });
      return new Response(JSON.stringify({
        error: "მოთხოვნა დამტკიცებულია, მაგრამ ამ წიგნის ცალკე PDF ფაილი Supabase Storage-ში ვერ მოიძებნა. ადმინისტრატორმა ამ წიგნში PDF ხელახლა უნდა ატვირთოს.",
      }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    if (signError || !signed?.signedUrl) {
      throw signError ?? new Error("Could not create signed URL");
    }

    // Record only successful server-authorized file access attempts.
    // Analytics failures must never block a valid reading or download.
    const { error: analyticsError } = await admin.from("book_activity").insert({
      book_id: bookId,
      user_id: requesterId,
      event_type: action,
    });
    if (analyticsError) console.warn("Could not record book activity:", analyticsError);

    return new Response(JSON.stringify({ url: signed.signedUrl }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch (error) {
    // Supabase SDK/PostgREST errors are sometimes plain objects rather than
    // Error instances. String(error) would become "[object Object]" and was
    // incorrectly interpreted below as a missing Storage object.
    const errorRecord = error && typeof error === "object"
      ? error as Record<string, unknown>
      : null;
    const detailParts = [
      error instanceof Error ? error.message : null,
      errorRecord?.message,
      errorRecord?.error,
      errorRecord?.details,
      errorRecord?.hint,
    ].filter((value) => typeof value === "string" && value.trim()) as string[];
    const detail = detailParts.length
      ? [...new Set(detailParts)].join(" | ")
      : typeof error === "string" ? error : "Unknown non-Error exception";
    const diagnostic = {
      name: error instanceof Error ? error.name : errorRecord?.name ?? null,
      message: detail,
      code: errorRecord?.code ?? null,
      status: errorRecord?.status ?? errorRecord?.statusCode ?? null,
      details: errorRecord?.details ?? null,
      hint: errorRecord?.hint ?? null,
    };
    console.error("book-access error:", JSON.stringify(diagnostic));
    const lower = detail.toLowerCase();
    const safeMessage = lower.includes("not found") ||
        lower.includes("object not found") ||
        lower.includes("no such object")
      ? "წიგნის ფაილი ვერ მოიძებნა. Supabase Storage-ის book-files bucket-ში მითითებული ფაილი გადაამოწმე."
      : lower.includes("server configuration")
        ? "წიგნის სერვისის კონფიგურაცია ვერ მოიძებნა. შეამოწმე Supabase Edge Function-ის secrets."
        : "წიგნის გახსნა ვერ მოხერხდა. Supabase-ის book-access Logs-ში ახლა გამოჩნდება რეალური შეცდომის მიზეზი.";
    return new Response(JSON.stringify({ error: safeMessage }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
});
