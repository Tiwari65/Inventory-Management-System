let products = [];

const pages = {
  dashboard: document.getElementById("dashboardPage"),
  products: document.getElementById("productsPage"),
  inventory: document.getElementById("inventoryPage"),
  add: document.getElementById("addPage")
};

const title = {dashboard:"Dashboard",products:"Products",inventory:"Inventory",add:"Add Product"};

document.querySelectorAll(".nav[data-page]").forEach(btn => {
  btn.addEventListener("click", () => go(btn.dataset.page));
});


function go(page) {
  Object.values(pages).forEach(p => p.classList.remove("active"));
  pages[page].classList.add("active");
  document.getElementById("pageTitle").textContent = title[page];
  document.querySelectorAll(".nav[data-page]").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  renderAll();
}

async function loadProducts() {
  const res = await fetch("/api/products");
  products = await res.json();
  renderAll();
}

function money(v) {
  return "₹" + Number(v).toLocaleString("en-IN", {maximumFractionDigits:2});
}

function status(q) {
  if (q === 0) return '<span class="status out">Out of Stock</span>';
  if (q <= 10) return '<span class="status low">Low Stock</span>';
  return '<span class="status in">In Stock</span>';
}

function renderAll() {
  renderDashboard();
  renderProducts();
  renderInventory();
}

function renderDashboard() {
  const totalStock = products.reduce((s,p)=>s+p.quantity,0);
  const low = products.filter(p=>p.quantity>0 && p.quantity<=10).length;
  const value = products.reduce((s,p)=>s+p.quantity*p.price,0);
  document.getElementById("totalProducts").textContent = products.length;
  document.getElementById("totalStock").textContent = totalStock;
  document.getElementById("lowStock").textContent = low;
  document.getElementById("inventoryValue").textContent = money(value);

  document.getElementById("dashboardTable").innerHTML = products.slice(0,5).map(p => `
    <tr><td>${esc(p.product_code)}</td><td><b>${esc(p.name)}</b></td><td>${esc(p.category)}</td>
    <td>${p.quantity}</td><td>${money(p.price)}</td><td>${status(p.quantity)}</td></tr>
  `).join("");
}

function renderProducts() {
  const search = (document.getElementById("search")?.value || "").toLowerCase();
  const category = document.getElementById("category")?.value || "";
  const filtered = products.filter(p => {
    const text = `${p.product_code} ${p.name} ${p.category} ${p.supplier}`.toLowerCase();
    return text.includes(search) && (!category || p.category === category);
  });

  document.getElementById("productsTable").innerHTML = filtered.map(p => `
    <tr>
      <td>${esc(p.product_code)}</td><td><b>${esc(p.name)}</b></td><td>${esc(p.category)}</td>
      <td>${p.quantity}</td><td>${money(p.price)}</td><td>${esc(p.supplier)}</td>
      <td>
        <button class="small-btn edit" onclick="openEdit(${p.id})">✏️</button>
        <button class="small-btn delete" onclick="removeProduct(${p.id})">🗑️</button>
      </td>
    </tr>
  `).join("");
}

function renderInventory() {
  const inStock = products.filter(p=>p.quantity>10).length;
  const low = products.filter(p=>p.quantity>0 && p.quantity<=10).length;
  const out = products.filter(p=>p.quantity===0).length;
  document.getElementById("inStockCount").textContent = `${inStock} products`;
  document.getElementById("lowStockCount").textContent = `${low} products`;
  document.getElementById("outStockCount").textContent = `${out} products`;

  document.getElementById("inventoryTable").innerHTML = products.map(p => `
    <tr>
      <td><b>${esc(p.name)}</b><br><small>${esc(p.product_code)}</small></td>
      <td>${esc(p.category)}</td><td>${p.quantity}</td><td>${status(p.quantity)}</td>
      <td>
        <button class="small-btn stock" onclick="changeStock(${p.id},-1)">−</button>
        <button class="small-btn stock" onclick="changeStock(${p.id},1)">+</button>
        <button class="small-btn stock" onclick="changeStock(${p.id},10)">+10</button>
      </td>
    </tr>
  `).join("");
}

document.getElementById("search").addEventListener("input", renderProducts);
document.getElementById("category").addEventListener("change", renderProducts);

document.getElementById("addForm").addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  data.quantity = Number(data.quantity);
  data.price = Number(data.price);
  const res = await fetch("/api/products", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const result = await res.json();
  if (!res.ok) return toast(result.error || "Could not add product");
  e.target.reset();
  toast("Product added successfully");
  go("products");
});

function openEdit(id) {
  const p = products.find(x=>x.id===id);
  if (!p) return;
  const f = document.getElementById("editForm");
  f.id.value=p.id; f.product_code.value=p.product_code; f.name.value=p.name;
  f.category.value=p.category; f.quantity.value=p.quantity; f.price.value=p.price; f.supplier.value=p.supplier;
  document.getElementById("modal").style.display="flex";
}

function closeModal() { document.getElementById("modal").style.display="none"; }

document.getElementById("editForm").addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const id = data.id; delete data.id;
  data.quantity=Number(data.quantity); data.price=Number(data.price);
  const res = await fetch(`/api/products/${id}`, {method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const result = await res.json();
  if (!res.ok) return toast(result.error || "Could not update product");
  closeModal(); toast("Product updated successfully"); await loadProducts();
});

async function removeProduct(id) {
  const p=products.find(x=>x.id===id);
  if (!confirm(`Delete "${p.name}"?`)) return;
  const res=await fetch(`/api/products/${id}`,{method:"DELETE"});
  const result=await res.json();
  if(!res.ok) return toast(result.error || "Could not delete product");
  toast("Product deleted"); await loadProducts();
}

async function changeStock(id, change) {
  const res=await fetch(`/api/products/${id}/stock`,{
    method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({change})
  });
  const result=await res.json();
  if(!res.ok) return toast(result.error || "Could not change stock");
  await loadProducts();
}

function toast(message) {
  const el=document.getElementById("toast");
  el.textContent=message; el.style.display="block";
  clearTimeout(window.toastTimer);
  window.toastTimer=setTimeout(()=>el.style.display="none",2200);
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

document.getElementById("themeBtn").addEventListener("click",()=>{
  document.body.classList.toggle("dark");
});


loadProducts();
