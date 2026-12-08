# Supabase setup — Georgian Book Library

The integration is being prepared on `feature/supabase-integration`. The live `main` branch remains unchanged until setup is complete and the pull request is reviewed and merged.

## 1. Re-run the database and Storage policies

The schema has since been extended with a global downloads setting. In Supabase → SQL Editor → New query, run the full latest [supabase/schema.sql](supabase/schema.sql) from this branch again. It is safe to re-run and keeps the existing administrator record.

It configures:
- public read access only for published books;
- admin-only create, update, publish and delete operations;
- global download toggle in `site_settings`;
- public cover reads with admin-only writes;
- admin-only writes to the private `book-files` bucket.

## 2. Add browser configuration

Edit `supabase-config.js` on this branch. Replace the two placeholder strings with:
- `url`: the Project URL shown by Supabase → Connect;
- `publishableKey`: the key beginning `sb_publishable_` from Project Settings → API Keys.

These are deliberately public browser values. Do not use a Secret key (`sb_secret_`), legacy `service_role` key, or database password in this file or anywhere in browser code.

## 3. Deploy the book-access Edge Function from the Dashboard

1. Supabase → Edge Functions → Deploy a new function → Via Editor.
2. Name it exactly `book-access`.
3. Replace the starter code with [supabase/functions/book-access/index.ts](supabase/functions/book-access/index.ts).
4. Turn **Verify JWT OFF** for this function. Public visitors need to read already-published books without signing in; the function independently checks publication status and download permission before issuing a 60-second signed URL.
5. Deploy the function.

The function uses Supabase-injected secrets from the server runtime only. Never copy any Secret/service_role key into the function source or the browser.

## 4. Hosting

The current website is static HTML/CSS/JavaScript. In Vercel, keep Framework Preset set to **Other** and Root Directory `./`. No Next.js migration is involved.

After the config file and function are ready, the branch can be deployed to a Vercel Preview URL for testing before merging to `main`.


## 5. Authors sidebar visibility

The Admin → Settings panel includes a global toggle for the public authors sidebar. Run [supabase/migrations/20261202_add_authors_panel_setting.sql](supabase/migrations/20261202_add_authors_panel_setting.sql) once in Supabase → SQL Editor. The setting defaults to enabled and is stored in the singleton `site_settings` row.

## 6. Book publication year and page count

The Admin → Add Book and Edit Book forms support a publication year and page count. The publication year uses the existing `books.year` column. To store the page count, run [supabase/migrations/20261203_add_book_page_count.sql](supabase/migrations/20261203_add_book_page_count.sql) once in Supabase → SQL Editor. Existing catalog entries remain available if the migration has not yet been applied, but the metadata fields stay unavailable until it is run.


## 7. Personal bookshelf, reading progress and ratings

Run [supabase/migrations/20261203_add_personal_library_features.sql](supabase/migrations/20261203_add_personal_library_features.sql) once in Supabase → SQL Editor. It creates per-user shelf and reading-progress records, per-user ratings, row-level security, and a public view with anonymous rating averages/counts only. Each user can access only their own shelf, progress and rating.


## 8. Administrator's personal reading and download permissions

Run [supabase/migrations/20261203_enable_admin_book_access.sql](supabase/migrations/20261203_enable_admin_book_access.sql) once in Supabase → SQL Editor. It enables online reading and downloads for `gegazerekidze@gmail.com` without changing the administrator role. In Admin → Users, switches are also available on administrator rows, so these personal book permissions can be turned on or off independently.

The `book-access` Edge Function now checks `user_access` for administrator and regular accounts alike. After updating this branch, open Supabase → Edge Functions → `book-access`, replace its code with [supabase/functions/book-access/index.ts](supabase/functions/book-access/index.ts), and Deploy. The website sends the signed-in session token explicitly when requesting a book file.


## Administrator downloads across all books

An account listed in `admin_users` can download every published book when its own `user_access.download_enabled` permission and the site-wide `site_settings.downloads_enabled` switch are enabled. The per-book `books.download_enabled` flag applies only to regular users. After changing `supabase/functions/book-access/index.ts`, redeploy the Edge Function with:
`supabase functions deploy book-access --project-ref yaeblogvsyrmpywyffkb`


## წიგნის მონაცემების მოძიება და თარგმნა (GegaEbooks)
ადმინისტრატორს შეუძლია გამოცემის მოძიება ISBN-ით ან სათაურით. ძებნა იყენებს Open Library-სა და Google Books-ს. არჩეული ჩანაწერი ავსებს სათაურს, ავტორს, ჟანრს, გამოცემის თარიღს/წელს, გამომცემლობას, ISBN-ს, ენას, გვერდების რაოდენობასა და ყდის ბმულს. მონაცემები რჩება რედაქტირებადი და ინახება წიგნის დამატებისას. Google Books-ის აღწერა ავტომატურად ითარგმნება ქართულად, თუ Google Cloud Translation secret დაყენებულია.

### ჩართვა
1. Supabase SQL Editor-ში გაუშვი supabase/migrations/20261204_add_book_metadata.sql.
2. Supabase Dashboard → Edge Functions-ში შექმენი book-metadata ფუნქცია, ჩასვი supabase/functions/book-metadata/index.ts ფაილის სრული კოდი და დააჭირე Deploy.
3. Google Cloud Console-ში ჩართე Cloud Translation API, დააყენე Billing და შექმენი API key. Supabase Dashboard → Edge Function Secrets-ში დაამატე GOOGLE_TRANSLATE_API_KEY და ჩასვი გასაღები. ის არ ჩასვა საჯარო საიტის კოდში ან GitHub-ში.
4. წიგნების ძებნა იმუშავებს თარგმნის გასაღების გარეშეც; ქართული თარგმნა გააქტიურდება secret-ის დამატების შემდეგ.

Open Library-ის ძებნა ხდება ადმინისტრატორის ხელით მოთხოვნისას. მოძიებული შედეგი გადაამოწმე ზუსტ გამოცემასთან — ერთსა და იმავე სათაურს რამდენიმე გამოცემა შეიძლება ჰქონდეს.


## 9. თემატური კოლექციები და საყვარელი ავტორები

გაუშვი `supabase/migrations/20261206_add_collections_and_favorite_authors.sql` Supabase → SQL Editor-ში.

მიგრაცია ქმნის:
- თემატურ კოლექციებს და მათში წიგნების დალაგებულ სიას. ადმინისტრატორი მართავს კოლექციებს ადმინ პანელის ახალ ჩანართში **კოლექციები**;
- პირად საყვარელ ავტორებს. თითოეული მომხმარებელი მხოლოდ საკუთარ სიას ხედავს და ცვლის;
- Row Level Security წესებს: საჯაროდ ჩანს მხოლოდ გამოქვეყნებული კოლექციები და გამოქვეყნებული წიგნები, ხოლო კოლექციების მართვა მხოლოდ ადმინისტრატორს შეუძლია.

საიტის მთავარ გვერდზე გამოჩნდება გამოქვეყნებული კოლექციები. კოლექციის გახსნისას გამოჩნდება მასში დამატებული წიგნები.

## 10. მსგავსი წიგნები, ავტორის გვერდები, გაზიარება და სერიები

ამ ფუნქციებს ცალკე SQL მიგრაცია არ სჭირდება მას შემდეგ, რაც წიგნების სერიისა და საყვარელი ავტორების არსებული მიგრაციები უკვე გაშვებულია:
- წიგნის დეტალებში ჩნდება მსგავსი წიგნები ჟანრის, ავტორის ან სერიის მიხედვით;
- კატალოგში, ავტორების პანელსა და წიგნის დეტალებში ავტორის სახელზე დაჭერით იხსნება მისი გვერდი, სადაც ჩანს კატალოგში არსებული წიგნები და ჟანრები;
- „ჩემი ავტორები“ ცალკე პირადი გვერდია: ჯერ ჩანს არჩეული ავტორების სია, ხოლო ავტორის არჩევის შემდეგ — მისი წიგნები;
- წიგნის გაზიარება იყენებს მოწყობილობის გაზიარების მენიუს, ან ბმულს აკოპირებს. ბმულს კონკრეტული წიგნის გახსნა შეუძლია;
- კატალოგსა და წიგნის დეტალებში სერიის სახელზე დაჭერით იხსნება სერიის გვერდი, სადაც ნაწილები რიგითი ნომრის მიხედვით ლაგდება.

## 11. კატალოგის დალაგება, ფილტრები და წიგნის შეცდომის შეტყობინებები

კატალოგში დამატებულია:
- დალაგება ბოლოს დამატებული, მაღალი შეფასება, სათაური და გამოცემის წელი;
- ფილტრი წიგნის ფორმატისა და გამოცემის წლის მიხედვით. ჟანრის ფილტრები და ძებნა კვლავ მუშაობს ამ ფილტრებთან ერთად.

წიგნის დეტალებში ღილაკით **შეცდომის შეტყობინება** ვიზიტორს შეუძლია მიუთითოს, რომ ფაილი არ იხსნება, ყდა არასწორია, მეტამონაცემებია შეცდომით ან სხვა პრობლემა აქვს. შეტყობინებები ინახება პირადი მონაცემების მინიმალური მოცულობით; მომხმარებლის ელფოსტა არასავალდებულოა.

შეტყობინებების შესანახად Supabase → SQL Editor-ში გაუშვი ერთხელ:
`supabase/migrations/20261206_add_book_reports.sql`

შემდეგ ადმინ პანელში გამოჩნდება ჩანართი **შეტყობინებები**, სადაც ადმინისტრატორს შეუძლია ყველა შეტყობინების ნახვა და სტატუსის შეცვლა: ახალი, განხილვაშია ან მოგვარებულია. RLS წესებით შეტყობინების დამატება შეუძლიათ ვიზიტორებსაც, ხოლო მათი წაკითხვა და სტატუსის შეცვლა მხოლოდ ადმინისტრატორს შეუძლია.

## 12. ჩემი ფიზიკური წიგნები

ადმინისტრატორის პანელში დაემატა პირადი განყოფილება **ჩემი ფიზიკური წიგნები**. ჩანაწერები ინახება `physical_books` ცხრილში და საჯარო კატალოგში არ ჩანს. ცხრილზე Row Level Security უფლებას აძლევს მხოლოდ `admin_users` ცხრილში არსებულ ადმინისტრატორებს, რომ ნახონ, დაამატონ, შეცვალონ ან წაშალონ ჩანაწერები.

პირველად Supabase → SQL Editor → New query-ში გაუშვი:
`supabase/migrations/20261206_add_physical_books.sql`

შემდეგ საიტზე განაახლე ადმინ პანელი და გახსენი ჩანართი **ჩემი ფიზიკური წიგნები**. ფორმაში შეგიძლია მიუთითო სათაური, ავტორი, ჟანრი (მათ შორის საკუთარი ჟანრი), გამოცემის წელი, გამომცემლობა, ენა, ISBN, გვერდების რაოდენობა, სერია, თაროს ადგილი, ყდის ბმული, წიგნის სტატუსი, ფიზიკური მდგომარეობა და პირადი შენიშვნები.


## 13. ადმინისტრირების დამატებითი კატეგორიები და წვდომის კონტროლი

Supabase → SQL Editor → New query-ში გაუშვი ერთხელ:
`supabase/migrations/20261208_admin_controls_and_user_blocks.sql`

მიგრაცია ამატებს:
- ახალი მომხმარებლების რეგისტრაციის სერვერულ შეჩერებას — Auth-ის ახალი ანგარიშის შექმნას მონაცემთა ბაზის trigger-იც ამოწმებს;
- Maintenance Mode-ის საერთო პარამეტრსა და ვიზიტორებისთვის გამოსაჩენ შეტყობინებას;
- მთავარი გვერდის განყოფილებების ჩვენება/დამალვის პარამეტრებს;
- წიგნის დეტალებში ავტორის, ჟანრის, აღწერის, სერიის, ფორმატის, გამოცემის თარიღის, გამომცემლობის, გვერდების რაოდენობის, ენისა და წყაროს დამოუკიდებელ ხილვადობას;
- მომხმარებლის დროებითი დაბლოკვის ველებს და დაბლოკილი ანგარიშების შეზღუდვას პირად თაროსა და შეფასებებზე.

შემდეგ განაახლე ორივე Supabase Edge Function, რათა მომხმარებლის დროებითი ბლოკირება იმუშაოს როგორც შესვლის, ისე წიგნის ფაილზე წვდომის დროს:
`supabase functions deploy manage-users --project-ref yaeblogvsyrmpywyffkb`
`supabase functions deploy book-access --project-ref yaeblogvsyrmpywyffkb`

Dashboard-იდან განახლებისას ჩაანაცვლე Edge Functions → `manage-users` და `book-access` არსებული კოდი ამ branch-ის შესაბამისი `supabase/functions/.../index.ts` ფაილების სრული შიგთავსით და დააჭირე Deploy-ს. Secret/service_role გასაღებები კოდში არ ჩასვა.

ადმინ პანელში პარამეტრები დაყოფილია ხუთ კატეგორიად: **საიტის ფუნქციები**, **მთავარი გვერდი**, **მომხმარებლები**, **წიგნები**, **უსაფრთხოება**. დროებითი ბლოკის ხანგრძლივობაა 24 საათი, 7 დღე ან 30 დღე; ადმინისტრატორის ანგარიშები ამ სიიდან არ იბლოკება.

- დაბლოკილ მომხმარებელს საჯარო კატალოგის დათვალიერება შეუძლია, მაგრამ ვერ წაიკითხავს ან ჩამოტვირთავს წიგნებს, ვერ შეცვლის პირად თაროსა და შეფასებებს და ვერ შექმნის ან შეცვლის საზოგადოების პოსტებს, კომენტარებს, მოწონებებსა და პროფილის ფოტოს.
- Maintenance Mode ბლოკავს ჩვეულებრივ გვერდსა და წიგნის ფაილების სერვერულ გაცემას; ადმინისტრატორს მართვის პანელზე წვდომა უნარჩუნდება. ტექნიკურ რეჟიმში რეგისტრაციაც იბლოკება.


## 14. დინამიკური მთავარი გვერდის პანელები

მთავარი გვერდის პანელების მართვა ავტომატურია. Supabase → SQL Editor-ში გაუშვი ერთხელ:
`supabase/migrations/20261208_dynamic_homepage_panel_settings.sql`

მიგრაცია ქმნის `site_settings.homepage_panels` JSONB ველს და ინარჩუნებს უკვე არსებულ ოთხ პარამეტრს: განწყობის პანელი, ავტორები, თემატური კოლექციები და მკითხველების სივრცის ბმული.

შემდგომში ახალი პანელის დამატებისას `index.html`-ში მის მთავარ ელემენტს მიანიჭე უნიკალური `data-home-panel` მნიშვნელობა. სურვილისამებრ დაამატე `data-home-panel-label` და `data-home-panel-description`. ადმინისტრატორის პანელში, **პარამეტრები → მთავარი გვერდი**, ახალი ჩამრთველი ავტომატურად შეიქმნება; მდგომარეობა JSONB-ში შეინახება და ყველა ვიზიტორზე გავრცელდება. ახალი პანელისთვის ცალკე SQL სვეტის ან JavaScript ჩამრთველის დამატება აღარ დაგჭირდება.


## 15. ცალკე PDF ფაილი მომხმარებლის დამტკიცებული ჩამოტვირთვისთვის

ადმინისტრატორს შეუძლია წიგნის ონლაინ წასაკითხი ძირითადი ფაილისგან დამოუკიდებლად ატვირთოს დამატებითი PDF. მომხმარებლის მოთხოვნის დამტკიცების შემდეგ ჩამოტვირთვის ღილაკი გასცემს სწორედ ამ ცალკე PDF-ს, ხოლო ონლაინ მკითხველი კვლავ იყენებს ძირითად ფაილს.

პირველად Supabase → SQL Editor → New query-ში გაუშვი ერთხელ:

`supabase/migrations/20261208_add_download_pdf_file_path.sql`

შემდეგ განაახლე `book-access` Edge Function:

1. Supabase → Edge Functions → `book-access` გახსენი.
2. კოდი მთლიანად ჩაანაცვლე ამ branch-ის `supabase/functions/book-access/index.ts` ფაილის შიგთავსით.
3. დარწმუნდი, რომ **Verify JWT** გამორთულია (OFF), როგორც ამ პროექტის არსებული კონფიგურაცია მოითხოვს.
4. დააჭირე **Deploy**.

წიგნის დამატების ფორმაში ახალი ველია **ჩამოსატვირთი PDF ვერსია**. ეს ველი არასავალდებულოა; აქ ატვირთული უნდა იყოს PDF. წიგნის რედაქტირებისას ფაილის შეცვლა ან წაშლაც შეგიძლია. PDF ინახება პირად `book-files` საცავში და საჯარო ბმული არ იქმნება.

თუ მომხმარებლის მოთხოვნა დამტკიცებულია და წიგნს დამატებითი PDF აქვს, მომხმარებელს წიგნის გვერდზე, ონლაინ წაკითხვის ქვემოთ, გამოუჩნდება **PDF ვერსიის ჩამოტვირთვა**. სხვა მომხმარებლები ამ PDF-ს ვერ ჩამოტვირთავენ მხოლოდ იმიტომ, რომ ფაილი ატვირთულია — საჭიროა შესაბამისი მომხმარებლისა და წიგნის მოთხოვნის დამტკიცება. საიტის საერთო ჩამოტვირთვის პარამეტრიც ჩართული უნდა იყოს.
