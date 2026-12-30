// BYTEVAULT ADMIN SYSTEM

const DEFAULT_PASSWORD = "Fr3on@2026";

let password = localStorage.getItem("bytevault_admin_password") || DEFAULT_PASSWORD;

let data = JSON.parse(
    localStorage.getItem("bytevault_data") || "[]"
);

// LOGIN

function login(){

    let entered = document.getElementById("password").value;

    password = localStorage.getItem("bytevault_admin_password") || DEFAULT_PASSWORD;

    if(entered === password){

        sessionStorage.setItem("bytevault_admin_session","true");

        document.getElementById("login").style.display="none";

        document.getElementById("dashboard").style.display="block";

        updateDashboard();

    }else{

        document.getElementById("error").textContent="كلمة المرور غير صحيحة!";

    }

}

// LOGOUT

function logout(){

    sessionStorage.removeItem("bytevault_admin_session");

    location.reload();

}

// CHECK SESSION

if(sessionStorage.getItem("bytevault_admin_session")==="true"){

    document.getElementById("login").style.display="none";

    document.getElementById("dashboard").style.display="block";

    updateDashboard();

}

// UPDATE DATA

function updateData(){

    data=JSON.parse(localStorage.getItem("bytevault_data")||"[]");

    updateDashboard();

}

// DASHBOARD

function updateDashboard(){

    data=JSON.parse(localStorage.getItem("bytevault_data")||"[]");

    document.getElementById("total").textContent=data.length;

    document.getElementById("categories").textContent=
    new Set(data.map(x=>x.category)).size;

    document.getElementById("favorites").textContent=
    data.filter(x=>x.favorite).length;

    let recent=document.getElementById("recent");

    let latest=data.slice(0,5);

    if(latest.length===0){

        recent.innerHTML='<div class="empty">لا توجد بيانات مضافة حتى الآن</div>';

    }else{

        recent.innerHTML=latest.map(item=>`

            <div style="padding:12px;border-bottom:1px solid #1d2c40">

                <strong>${escapeHTML(item.title)}</strong>

                <p style="color:#8795aa;font-size:12px">
                    ${escapeHTML(item.category)}
                </p>

            </div>

        `).join("");

    }

    renderTable();

}

// TABLE

function renderTable(){

    let body=document.getElementById("tableBody");

    let search=document.getElementById("search").value.toLowerCase();

    let filtered=data.filter(item=>
        (item.title+" "+item.category+" "+item.description)
        .toLowerCase().includes(search)
    );

    if(filtered.length===0){

        body.innerHTML=`
        <tr>
        <td colspan="4" style="text-align:center">لا توجد بيانات</td>
        </tr>`;

        return;

    }

    body.innerHTML=filtered.map(item=>`

        <tr>

            <td>${escapeHTML(item.title)}</td>

            <td>${escapeHTML(item.category)}</td>

            <td>${escapeHTML(item.date||"-")}</td>

            <td>

                <button class="edit" onclick="editItem(${Number(item.id)})">
                    تعديل
                </button>

                <button class="delete" onclick="deleteItem(${Number(item.id)})">
                    حذف
                </button>

            </td>

        </tr>

    `).join("");

}

// DELETE

function deleteItem(id){

    if(!confirm("هل تريد حذف هذه البيانات نهائياً؟"))return;

    data=data.filter(item=>item.id!==id);

    localStorage.setItem("bytevault_data",JSON.stringify(data));

    updateDashboard();

}

// EDIT

function editItem(id){

    let item=data.find(x=>x.id===id);

    if(!item)return;

    let title=prompt("تعديل عنوان البيانات:",item.title);

    if(title===null)return;

    let description=prompt("تعديل الوصف:",item.description);

    if(description===null)return;

    let category=prompt("تعديل التصنيف:",item.category);

    if(category===null)return;

    item.title=title.trim()||item.title;
    item.description=description.trim();
    item.category=category.trim()||item.category;

    localStorage.setItem("bytevault_data",JSON.stringify(data));

    updateDashboard();

    alert("تم تعديل البيانات بنجاح!");

}

// NAVIGATION

function showSection(section,element){

    document.querySelectorAll(".main > section").forEach(s=>{
        s.style.display="none";
    });

    document.getElementById(section).style.display="block";

    document.querySelectorAll(".nav").forEach(n=>{
        n.classList.remove("active");
    });

    element.classList.add("active");

    updateDashboard();

}

// EXPORT

function exportData(){

    let blob=new Blob(
        [JSON.stringify(data,null,2)],
        {type:"application/json"}
    );

    let url=URL.createObjectURL(blob);

    let a=document.createElement("a");

    a.href=url;

    a.download="BYTEVAULT_BACKUP.json";

    a.click();

    URL.revokeObjectURL(url);

}

// CHANGE PASSWORD

function changePassword(){

    let newPassword=document.getElementById("newPassword").value.trim();

    if(newPassword.length<8){

        alert("كلمة المرور يجب أن تكون 8 أحرف على الأقل");

        return;

    }

    localStorage.setItem("bytevault_admin_password",newPassword);

    password=newPassword;

    document.getElementById("newPassword").value="";

    alert("تم تحديث كلمة المرور بنجاح!");

}

// HTML SECURITY

function escapeHTML(value){

    return String(value??"").replace(/[&<>"']/g,char=>({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);

}

// AUTO REFRESH

window.addEventListener("storage",function(e){

    if(e.key==="bytevault_data"){

        updateData();

    }

});

setInterval(updateData,3000);
