const starterBooks = [
 {id:1,title:"მარტოსული პლანეტა",author:"ნიკა ლომიძე",genre:"სამეცნიერო ფანტასტიკა",year:"2024",description:"მომავლის სამყაროში მოგზაურობა, სადაც ერთი აღმოჩენა კაცობრიობის ბედს ცვლის.",tone:"tone1",symbol:"✦",format:"EPUB"},
 {id:2,title:"ჩრდილის ქალაქი",author:"ანა ბერიძე",genre:"დეტექტივი",year:"2023",description:"ქალაქში მომხდარი უცნაური ამბები გამომძიებელს წარსულის საიდუმლოებამდე მიიყვანს.",tone:"tone2",symbol:"⌁",format:"PDF"},
 {id:3,title:"უკანასკნელი სიზმარი",author:"გიორგი ქავთარაძე",genre:"დრამა",year:"2022",description:"ემოციური ამბავი არჩევანზე, დანაკარგსა და მეორე შანსზე.",tone:"tone3",symbol:"☾",format:"EPUB"},
 {id:4,title:"მწვანე ჰორიზონტი",author:"მარიამ გელაშვილი",genre:"ფანტასტიკა",year:"2025",description:"ფანტასტიკური თავგადასავალი უცნობ მიწაზე, სადაც ბუნებას საკუთარი მეხსიერება აქვს.",tone:"tone4",symbol:"❋",format:"PDF"},
 {id:5,title:"მინის ოთახი",author:"დავით მაისურაძე",genre:"დეტექტივი",year:"2021",description:"დახურული ოთახის საიდუმლო, რომელშიც ყველა მოწმე რაღაცას მალავს.",tone:"tone5",symbol:"◇",format:"PDF"},
 {id:6,title:"დროის მიღმა",author:"ელენე ჯაფარიძე",genre:"სამეცნიერო ფანტასტიკა",year:"2024",description:"მეცნიერი ექსპერიმენტს ატარებს, რომელიც დროის აღქმას სამუდამოდ ცვლის.",tone:"tone6",symbol:"⌛",format:"EPUB"}
];
let books = starterBooks.map(b=>({...b}));
let activeGenre="ყველა";
let activeAuthor="";
let downloadsEnabled = localStorage.getItem("shelf_downloads") !== "false";
const grid=document.querySelector("#bookGrid"), search=document.querySelector("#search");
const bookDialog=document.querySelector("#bookDialog");
function cover(b){
 const inner=b.coverUrl
   ? `<img src="${b.coverUrl}" alt="ყდა: ${b.title}" style="width:100%;height:100%;object-fit:contain;background:#111318;padding:7px">`
   : `<span class="cover-symbol">${b.symbol||"✦"}</span><span class="cover-title">${b.title}</span><span class="cover-author">${b.author}</span>`;
 return `<div class="cover ${b.tone||'tone1'}">${inner}</div>`;
}
function render(){
 const q=search.value.trim().toLowerCase();
 const filtered=books.filter(b=>
   (activeGenre==="ყველა"||b.genre===activeGenre) &&
   (!activeAuthor||b.author===activeAuthor) &&
   (`${b.title} ${b.author} ${b.genre}`).toLowerCase().includes(q)
 );
 grid.innerHTML=filtered.map(b=>`<article class="book-card" data-id="${b.id}">${cover(b)}<div class="book-info"><h3>${escapeHtml(b.title)}</h3><button type="button" class="book-author-filter" data-author-filter="${escapeHtml(b.author)}">${escapeHtml(b.author)}</button><div class="book-tags"><button type="button" class="book-genre-filter" data-genre-filter="${escapeHtml(b.genre)}">${escapeHtml(b.genre)}</button><span class="tag">${escapeHtml(b.format||"PDF")}</span></div></div></article>`).join("");
 document.querySelector("#count").textContent=`${filtered.length} წიგნი`;
 document.querySelector("#empty").classList.toggle("hidden",filtered.length!==0);
 document.querySelectorAll(".filter").forEach(btn=>btn.classList.toggle("active",btn.dataset.genre===(activeAuthor?"ყველა":activeGenre)));
 const activeFilter=document.querySelector("#activeFilter");
 if(activeFilter){
   if(activeAuthor) activeFilter.innerHTML=`<span>ავტორი: <b>${escapeHtml(activeAuthor)}</b></span><button type="button">ფილტრის მოხსნა ×</button>`;
   else if(activeGenre!=="ყველა") activeFilter.innerHTML=`<span>ჟანრი: <b>${escapeHtml(activeGenre)}</b></span><button type="button">ფილტრის მოხსნა ×</button>`;
   else activeFilter.innerHTML="";
   activeFilter.classList.toggle("hidden",!activeAuthor&&activeGenre==="ყველა");
   const clear=activeFilter.querySelector("button");
   if(clear) clear.addEventListener("click",clearCatalogFilters);
 }
 grid.querySelectorAll(".book-card").forEach(card=>card.addEventListener("click",event=>{
   if(event.target.closest("[data-author-filter], [data-genre-filter]")) return;
   openBook(Number(card.dataset.id));
 }));
 grid.querySelectorAll("[data-author-filter]").forEach(btn=>btn.addEventListener("click",event=>{
   event.stopPropagation();setAuthorFilter(btn.dataset.authorFilter);
 }));
 grid.querySelectorAll("[data-genre-filter]").forEach(btn=>btn.addEventListener("click",event=>{
   event.stopPropagation();setGenreFilter(btn.dataset.genreFilter);
 }));
}
function setAuthorFilter(author){
 activeAuthor=author;activeGenre="ყველა";search.value="";render();
}
function setGenreFilter(genre){
 activeGenre=genre;activeAuthor="";search.value="";render();
}
function clearCatalogFilters(){
 activeGenre="ყველა";activeAuthor="";search.value="";render();
}
function openBook(id){
 const b=books.find(x=>x.id===id); if(!b)return;
 const details=document.querySelector("#bookDetails");
 details.innerHTML=`<div class="detail-layout">${cover(b)}<div><div class="eyebrow">${b.genre} · ${b.year||"ახალი დამატებული"}</div><h2>${b.title}</h2><div style="font-size:12px;color:#b6b7be">${b.author}</div><p>${b.description||"აღწერა ჯერ დამატებული არ არის."}</p><div class="detail-actions">${b.fileUrl?`<a class="primary-btn" href="${b.fileUrl}" target="_blank" rel="noopener">ონლაინ წაკითხვა ↗</a>`:`<button class="primary-btn" disabled style="opacity:.5">ფაილი ჯერ არ არის ატვირთული</button>`}${downloadsEnabled&&b.fileUrl?`<a class="secondary-btn" href="${b.fileUrl}" download>ჩამოტვირთვა ↓</a>`:""}</div></div></div>`;
 bookDialog.showModal();
}
function showAdminTab(tab){
 document.querySelectorAll(".admin-tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));
 document.querySelectorAll(".admin-pane").forEach(x=>x.classList.add("hidden"));
 document.querySelector("#admin"+({manage:"Manage",add:"Add",settings:"Settings"}[tab])).classList.remove("hidden");
 if(tab==="manage")renderAdminBooks();
}
function renderAdminBooks(){
 const list=document.querySelector("#adminBookList");
 list.innerHTML=books.map(b=>`<div class="admin-book-row">
   ${b.coverUrl?`<img class="mini-cover" src="${b.coverUrl}" alt="">`:`<div class="mini-cover ${b.tone||''}" style="display:grid;place-items:center;color:#fff;font-size:20px">${b.symbol||"✦"}</div>`}
   <div><b>${escapeHtml(b.title)}</b><small>${escapeHtml(b.author)} · ${escapeHtml(b.format||"PDF")}</small></div>
   <div class="admin-actions"><button data-edit="${b.id}">რედაქტირება</button><button class="danger" data-delete="${b.id}">წაშლა</button></div>
 </div>`).join("") || `<p class="muted">ჯერ წიგნები არ არის დამატებული.</p>`;
 list.querySelectorAll("[data-edit]").forEach(btn=>btn.addEventListener("click",()=>editBook(Number(btn.dataset.edit))));
 list.querySelectorAll("[data-delete]").forEach(btn=>btn.addEventListener("click",()=>deleteBook(Number(btn.dataset.delete))));
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
let editingBookId=null;
function editBook(id){
 const b=books.find(x=>x.id===id);if(!b)return;
 const form=document.querySelector("#editBookForm");
 const genreSelect=form.elements.genre;
 const genres=["ფანტასტიკა","ფენტეზი","დეტექტივი","დრამა","სამეცნიერო ფანტასტიკა","სხვა"];
 genreSelect.innerHTML=genres.map(g=>`<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join("");
 if(b.genre&&!genres.includes(b.genre)){
   genreSelect.add(new Option(b.genre,b.genre));
 }
 form.elements.title.value=b.title||"";
 form.elements.author.value=b.author||"";
 genreSelect.value=b.genre||"ფენტეზი";
 form.elements.description.value=b.description||"";
 editingBookId=id;
 form.classList.remove("hidden");
 form.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function cancelEditBook(){
 const form=document.querySelector("#editBookForm");
 form.reset();
 form.classList.add("hidden");
 editingBookId=null;
}
function deleteBook(id){
 const b=books.find(x=>x.id===id);if(!b)return;
 if(!confirm(`წავშალოთ „${b.title}“?`))return;
 books=books.filter(x=>x.id!==id);render();renderAdminBooks();
}
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>setGenreFilter(btn.dataset.genre)));
search.addEventListener("input",render);
document.querySelector("#adminOpen").addEventListener("click",()=>{showAdminTab("manage");document.querySelector("#adminDialog").showModal()});
document.querySelectorAll(".admin-tab").forEach(btn=>btn.addEventListener("click",()=>showAdminTab(btn.dataset.tab)));
document.querySelector("#downloadsToggle").checked=downloadsEnabled;
document.querySelector("#downloadsToggle").addEventListener("change",e=>{downloadsEnabled=e.target.checked;localStorage.setItem("shelf_downloads",String(downloadsEnabled));const n=document.querySelector("#uploadNotice");n.textContent=downloadsEnabled?"ჩამოტვირთვა ჩართულია.":"ჩამოტვირთვა გამორთულია.";n.classList.remove("hidden");});
document.querySelectorAll("[data-close]").forEach(btn=>btn.addEventListener("click",()=>document.getElementById(btn.dataset.close).close()));
document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close()}));
document.querySelector("#editBookForm").addEventListener("submit",e=>{
 e.preventDefault();
 const b=books.find(x=>x.id===editingBookId);if(!b)return;
 const fd=new FormData(e.target);
 b.title=String(fd.get("title")||"").trim()||b.title;
 b.author=String(fd.get("author")||"").trim()||b.author;
 b.genre=String(fd.get("genre")||b.genre);
 b.description=String(fd.get("description")||"");
 cancelEditBook();
 render();renderAdminBooks();
 const n=document.querySelector("#uploadNotice");
 n.textContent="წიგნის მონაცემები განახლდა ამ ბრაუზერის მიმდინარე სესიაში.";
 n.classList.remove("hidden");
});
document.querySelector("#cancelEditBook").addEventListener("click",cancelEditBook);
document.querySelector("#uploadForm").addEventListener("submit",e=>{
 e.preventDefault(); const fd=new FormData(e.target),file=fd.get("file"),coverFile=fd.get("cover");
 if(!file)return;
 const url=URL.createObjectURL(file), coverUrl=coverFile&&coverFile.size?URL.createObjectURL(coverFile):null;
 books.unshift({id:Date.now(),title:fd.get("title"),author:fd.get("author"),genre:fd.get("genre"),description:fd.get("description"),format:file.name.toLowerCase().endsWith(".epub")?"EPUB":"PDF",fileUrl:url,coverUrl,tone:"tone3",symbol:"✦"});
 render();renderAdminBooks();const n=document.querySelector("#uploadNotice");n.textContent="წიგნი დაემატა ამ ბრაუზერის მიმდინარე სესიას. საჯარო საიტისთვის საჭიროა სერვერი და მონაცემთა ბაზა.";n.classList.remove("hidden");e.target.reset();
});
render();
