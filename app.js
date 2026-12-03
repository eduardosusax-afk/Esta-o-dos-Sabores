// Cadastre os produtos em PRODUCTS. Preços em reais (ex.: 29.90).
// O telefone abaixo pode ser alterado quando a loja definir o WhatsApp oficial.
const WHATSAPP_NUMBER = "5593984003445";
const PRODUCTS = [
  // Exemplo de cadastro:
  // { id: 1, name: "Pizza de calabresa", category: "Pizzas", description: "Descrição do produto", price: 39.90, emoji: "🍕" },
];
const CATEGORIES = ["Todos", "Pizzas", "Sorvetes", "Picolés", "Lanches"];
let activeCategory = "Todos";
let cart = [];
const money = value => value.toLocaleString("pt-BR", {style:"currency",currency:"BRL"});
const productsEl = document.querySelector("#products");
const categoriesEl = document.querySelector("#categories");
const cartItemsEl = document.querySelector("#cart-items");
function renderCategories(){
  categoriesEl.innerHTML = CATEGORIES.map(category => `<button class="category-button ${activeCategory===category?"active":""}" data-category="${category}">${category}</button>`).join("");
}
function renderProducts(){
  const visible = PRODUCTS.filter(p => activeCategory==="Todos" || p.category===activeCategory);
  productsEl.innerHTML = visible.length ? visible.map(p => `<article class="product-card"><div class="product-art" aria-hidden="true">${p.emoji || "🍽️"}</div><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description || "")}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="Adicionar ${escapeHtml(p.name)}">+</button></div></div></article>`).join("") : `<p class="empty-menu">${PRODUCTS.length ? "Não há produtos nesta categoria ainda." : "Estamos preparando nosso cardápio. Em breve você poderá fazer seu pedido por aqui!"}</p>`;
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addToCart(id){const item=cart.find(x=>x.id===id);item?item.quantity++:cart.push({id,quantity:1});renderCart();}
function changeQuantity(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.quantity+=delta;if(item.quantity<=0)cart=cart.filter(x=>x.id!==id);renderCart();}
function renderCart(){
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  document.querySelector("#cart-count").textContent=count;
  const lines=cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return p?{...p,quantity:item.quantity}:null;}).filter(Boolean);
  cartItemsEl.innerHTML=lines.length?lines.map(p=>`<div class="cart-line"><div><strong>${escapeHtml(p.name)}</strong><small>${money(p.price)} cada</small></div><div class="quantity"><button data-change="${p.id}" data-delta="-1" aria-label="Diminuir">−</button><strong>${p.quantity}</strong><button data-change="${p.id}" data-delta="1" aria-label="Aumentar">+</button></div></div>`).join(""):'<p class="cart-empty">Seu carrinho está vazio.</p>';
  document.querySelector("#cart-total").textContent=money(lines.reduce((sum,p)=>sum+p.price*p.quantity,0));
}
function openCart(){document.querySelector("#cart-overlay").hidden=false;}
function closeCart(){document.querySelector("#cart-overlay").hidden=true;}
categoriesEl.addEventListener("click",e=>{const button=e.target.closest("[data-category]");if(!button)return;activeCategory=button.dataset.category;renderCategories();renderProducts();});
productsEl.addEventListener("click",e=>{const button=e.target.closest("[data-add]");if(button)addToCart(Number(button.dataset.add));});
cartItemsEl.addEventListener("click",e=>{const button=e.target.closest("[data-change]");if(button)changeQuantity(Number(button.dataset.change),Number(button.dataset.delta));});
document.querySelector("#open-cart").addEventListener("click",openCart);
document.querySelector("#close-cart").addEventListener("click",closeCart);
document.querySelector("#cart-overlay").addEventListener("click",e=>{if(e.target.id==="cart-overlay")closeCart();});
document.querySelector("#checkout").addEventListener("click",()=>{
  if(!cart.length){alert("Adicione pelo menos um produto ao carrinho.");return;}
  if(!WHATSAPP_NUMBER){alert("O WhatsApp da loja ainda não foi configurado.");return;}
  const lines=cart.map(item=>{const p=PRODUCTS.find(x=>x.id===item.id);return p?`${item.quantity}x ${p.name} - ${money(p.price*item.quantity)}`:null;}).filter(Boolean);
  const total=cart.reduce((sum,item)=>{const p=PRODUCTS.find(x=>x.id===item.id);return sum+(p?p.price*item.quantity:0);},0);
  const message=`Olá! Gostaria de fazer este pedido na Estação dos Sabores:\n\n${lines.join("\n")}\n\nTotal dos produtos: ${money(total)}\n\nPor favor, confirme a disponibilidade e o valor da entrega.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank","noopener");
});
renderCategories();renderProducts();renderCart();