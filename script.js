const products = [
  {id:"p1",name:"شمع پایه کوتاه NGK",price:450000,category:"plug"},
  {id:"p2",name:"شمع سوزنی ایریدیوم",price:620000,category:"plug"},
  {id:"p3",name:"دست کامل وایر شمع",price:780000,category:"wire"},
  {id:"p4",name:"وایر تقویتی خودرو",price:950000,category:"wire"}
];
const cart = {};
const $ = (s)=>document.querySelector(s);
const $$ = (s)=>[...document.querySelectorAll(s)];
const fmt = n => new Intl.NumberFormat("fa-IR").format(n);
let activeFilter = "all";
function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),2200);}
function filterProducts(){
  const q=$("#searchInput").value.trim().toLocaleLowerCase();
  const sort=$("#sortSelect").value;
  let cards=$$(".product-card");
  cards.forEach(card=>{
    const category=card.dataset.category;
    const matchCategory=activeFilter==="all"||category===activeFilter;
    const matchText=card.dataset.name.toLocaleLowerCase().includes(q);
    card.hidden=!(matchCategory&&matchText);
  });
  const visible=cards.filter(c=>!c.hidden);
  if(sort!=="default"){
    visible.sort((a,b)=>{
      if(sort==="low")return Number(a.dataset.price)-Number(b.dataset.price);
      if(sort==="high")return Number(b.dataset.price)-Number(a.dataset.price);
      return a.dataset.name.localeCompare(b.dataset.name,"fa");
    }).forEach(card=>$("#productGrid").appendChild(card));
  }
  $("#emptyState").hidden=visible.length!==0;
  $("#productCount").textContent=fmt(visible.length)+" محصول";
}
$$(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".filter").forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");activeFilter=btn.dataset.filter;filterProducts();
}));
$("#searchInput").addEventListener("input",filterProducts);
$("#sortSelect").addEventListener("change",filterProducts);
$$(".add-btn").forEach(btn=>btn.addEventListener("click",()=>{
  const id=btn.dataset.id;cart[id]=(cart[id]||0)+1;renderCart();showToast("محصول به سبد خرید اضافه شد.");
}));
function renderCart(){
  const entries=Object.entries(cart).filter(([,qty])=>qty>0);
  const count=entries.reduce((sum,[,qty])=>sum+qty,0);
  const total=entries.reduce((sum,[id,qty])=>sum+products.find(p=>p.id===id).price*qty,0);
  $("#cartCount").textContent=fmt(count);$("#cartTotal").textContent=fmt(total)+" تومان";
  $("#cartItems").innerHTML=entries.length?entries.map(([id,qty])=>{
    const p=products.find(x=>x.id===id);
    return `<div class="cart-line"><div><strong>${p.name}</strong><small>${fmt(p.price)} تومان</small></div><div class="qty"><button data-action="minus" data-id="${id}" aria-label="کم کردن">−</button><b>${fmt(qty)}</b><button data-action="plus" data-id="${id}" aria-label="زیاد کردن">+</button></div></div>`;
  }).join(""):'<div class="cart-empty">سبد خرید شما هنوز خالی است.</div>';
}
$("#cartItems").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-action]");if(!btn)return;
  const id=btn.dataset.id;cart[id]+=btn.dataset.action==="plus"?1:-1;
  if(cart[id]<=0)delete cart[id];renderCart();
});
function openCart(){ $("#cartDrawer").classList.add("open");$("#overlay").classList.add("show");$("#cartDrawer").setAttribute("aria-hidden","false");}
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show");$("#cartDrawer").setAttribute("aria-hidden","true");}
$("#openCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#checkoutBtn").addEventListener("click",()=>{
  if(!Object.keys(cart).length){showToast("ابتدا محصولی به سبد خرید اضافه کنید.");return;}
  showToast("برای فعال‌سازی ثبت سفارش، اطلاعات تماس و درگاه پرداخت باید متصل شود.");
});
$("#menuToggle").addEventListener("click",()=>$(".main-nav").classList.toggle("open"));
$$(".main-nav a").forEach(a=>a.addEventListener("click",()=>$(".main-nav").classList.remove("open")));
$(".search-toggle").addEventListener("click",()=>{$("#products").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("#searchInput").focus(),400);});
renderCart();filterProducts();
