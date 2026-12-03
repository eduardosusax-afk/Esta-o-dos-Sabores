// Cardápio inicial baseado nas opções e valores já definidos com a loja.
const WHATSAPP_NUMBER = "5593991045803";
const PIZZA_TRAD = ["Calabresa","Bacon","Frango","Palmito","Presunto","Quatro Estações"];
const PIZZA_ESP = ["Estrogonofe de carne","Nordestina","Portuguesa","Moda da Casa"];
const PIZZA_DOCE = ["Brigadeiro","Prestígio","Romeu e Julieta","Tentação"];
const PIZZA_SIZES = ["Pequena","Média","Grande","Família","Gigante"];
const PIZZA_SLICES = [6,8,8,14,16];
const selectedSizes = {};
const TRAD_PRICES = [50,60,70,80,90];
const ESP_PRICES = [60,70,80,90,100];
const PRODUCTS = [
  ...PIZZA_TRAD.map((name,i)=>({id:"pt"+i,name,category:"Pizzas",group:"Tradicionais",prices:TRAD_PRICES,emoji:"🍕",description:"Pizza tradicional"})),
  ...PIZZA_ESP.map((name,i)=>({id:"pe"+i,name,category:"Pizzas",group:"Especiais",prices:ESP_PRICES,emoji:"🍕",description:"Pizza especial"})),
  ...PIZZA_DOCE.map((name,i)=>({id:"pd"+i,name,category:"Pizzas",group:"Doces",prices:TRAD_PRICES,emoji:"🍫",description:"Pizza doce"})),
  ...["Morango","Chocolate","Murici","Chocomenta","Maracujá","Flocos","Café","Tentação","Coco","Chocolate branco","Açaí"].map((name,i)=>({id:"s"+i,name,category:"Sorvete",price:58,unit:"kg",emoji:"🍨",description:"Sorvete vendido por peso. R$ 58,00 o quilo."})),
  ...[
    {name:"Coca-Cola 2L",price:15},{name:"Guaraná Tuchau 2L",price:15},{name:"Guaraná Antarctica 2L",price:15},{name:"Fanta Laranja 2L",price:15},{name:"Fanta Uva 2L",price:15},
    {name:"Coca-Cola 1L",price:10},{name:"Guaraná Antarctica 1L",price:10},{name:"Fanta Laranja 1L",price:10},
    {name:"Coca-Cola lata 350ml",price:6},{name:"Guaraná Antarctica lata 350ml",price:6},{name:"Fanta Laranja lata 350ml",price:6},{name:"Fanta Uva lata 350ml",price:6},
    {name:"Água mineral 500ml",price:4}
  ].map((p,i)=>({id:"r"+i,name:p.name,category:"Refrigerantes",price:p.price,emoji:"🥤",description:"Bebida gelada"}))
];
const CATEGORIES = ["Pizzas","Refrigerantes","Sorvete","Picolés"];
let activeCategory = "Pizzas", activePizzaGroup = "Tradicionais", cart = [];
const money = value => value.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const productsEl=document.querySelector("#products"), categoriesEl=document.querySelector("#categories"), cartItemsEl=document.querySelector("#cart-items");
function renderCategories(){
  categoriesEl.innerHTML=CATEGORIES.map(c=>`<button class="category-button ${activeCategory===c?"active":""}" data-category="${c}">${c}</button>`).join("");
}
function pizzaIcon(slices){
  const spokes=Array.from({length:slices},(_,i)=>{const a=(Math.PI*2*i/slices)-Math.PI/2;return `<line x1="16" y1="16" x2="${(16+13*Math.cos(a)).toFixed(2)}" y2="${(16+13*Math.sin(a)).toFixed(2)}"/>`;}).join("");
  return `<svg class="pizza-size-icon" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#f7b45f" stroke="#a94b2a" stroke-width="1.5"/><circle cx="16" cy="16" r="11.5" fill="#e96b3a"/>${spokes.replaceAll("<line","<line")}</svg>`.replace(/<line/g,'<line stroke="#fff1d6" stroke-width="1.15"');
}
function renderProducts(){
  if(activeCategory==="Picolés"){
    productsEl.innerHTML='<div class="category-note"><h3>Picolés</h3><p>Esta aba já está preparada. Falta inserir os nomes e preços exatos dos sabores para não publicar informações erradas.</p></div>';return;
  }
  let list=PRODUCTS.filter(p=>p.category===activeCategory);
  let subnav="";
  if(activeCategory==="Pizzas"){
    subnav=`<div class="subcategories">${["Tradicionais","Especiais","Doces"].map(g=>`<button class="category-button ${activePizzaGroup===g?"active":""}" data-pizza-group="${g}">${g}</button>`).join("")}</div>`;
    list=list.filter(p=>p.group===activePizzaGroup);
  }
  productsEl.innerHTML=subnav+(list.map(p=>{
    const sizes=p.prices?`<div class="size-label">Escolha o tamanho</div><div class="pizza-size-options" data-size-for="${p.id}">${PIZZA_SIZES.map((size,i)=>`<button type="button" class="pizza-size-option ${Number(selectedSizes[p.id]||0)===i?"selected":""}" data-size-index="${i}" aria-pressed="${Number(selectedSizes[p.id]||0)===i}">${pizzaIcon(PIZZA_SLICES[i])}<span class="pizza-size-name">${size}</span><strong>${money(p.prices[i])}</strong><small>${PIZZA_SLICES[i]} fatias</small></button>`).join("")}</div>`:"";
    const price=p.prices? p.prices[0]:p.price;
    const priceLabel=p.prices?money(price)+" a partir de":p.unit?money(price)+"/"+p.unit:money(price);
    return `<article class="product-card"><div class="product-art" aria-hidden="true">${p.emoji}</div><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p>${sizes}<div class="product-bottom"><span class="price">${priceLabel}</span><button class="add-button" data-add="${p.id}" aria-label="Adicionar ${escapeHtml(p.name)}">+</button></div></div></article>`;
  }).join("")||'<p class="empty-menu">Nenhum produto cadastrado nesta categoria.</p>');
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addToCart(id){
  const p=PRODUCTS.find(x=>x.id===id);if(!p)return;
  let sizeIndex=0, name=p.name, price=p.price;
  if(p.prices){sizeIndex=Number(selectedSizes[id]||0);name+=` (${PIZZA_SIZES[sizeIndex]}, ${PIZZA_SLICES[sizeIndex]} fatias)`;price=p.prices[sizeIndex];}
  const key=id+"-"+sizeIndex, item=cart.find(x=>x.key===key);
  item?item.quantity++:cart.push({key,id,name,price,quantity:1,unit:p.unit||""});renderCart();
}
function changeQuantity(key,delta){const item=cart.find(x=>x.key===key);if(!item)return;item.quantity+=delta;if(item.quantity<=0)cart=cart.filter(x=>x.key!==key);renderCart();}
function renderCart(){
  document.querySelector("#cart-count").textContent=cart.reduce((s,x)=>s+x.quantity,0);
  cartItemsEl.innerHTML=cart.length?cart.map(p=>`<div class="cart-line"><div><strong>${escapeHtml(p.name)}</strong><small>${money(p.price)} ${p.unit?"/"+p.unit:"cada"}</small></div><div class="quantity"><button data-change="${p.key}" data-delta="-1">−</button><strong>${p.quantity}</strong><button data-change="${p.key}" data-delta="1">+</button></div></div>`).join(""):'<p class="cart-empty">Seu carrinho está vazio.</p>';
  document.querySelector("#cart-total").textContent=money(cart.reduce((s,p)=>s+p.price*p.quantity,0));
}
function openCart(){document.querySelector("#cart-overlay").hidden=false;}
function closeCart(){document.querySelector("#cart-overlay").hidden=true;}
categoriesEl.addEventListener("click",e=>{const c=e.target.closest("[data-category]");const g=e.target.closest("[data-pizza-group]");if(c){activeCategory=c.dataset.category;renderCategories();renderProducts();}if(g){activePizzaGroup=g.dataset.pizzaGroup;renderProducts();}});
productsEl.addEventListener("click",e=>{const g=e.target.closest("[data-pizza-group]");if(g){activePizzaGroup=g.dataset.pizzaGroup;renderProducts();return;}const size=e.target.closest("[data-size-index]");if(size){const holder=size.closest("[data-size-for]");selectedSizes[holder.dataset.sizeFor]=Number(size.dataset.sizeIndex);renderProducts();return;}const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add);});
cartItemsEl.addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(b)changeQuantity(b.dataset.change,Number(b.dataset.delta));});
document.querySelector("#open-cart").addEventListener("click",openCart);document.querySelector("#close-cart").addEventListener("click",closeCart);
document.querySelector("#cart-overlay").addEventListener("click",e=>{if(e.target.id==="cart-overlay")closeCart();});
document.querySelector("#checkout").addEventListener("click",()=>{
  if(!cart.length){alert("Adicione pelo menos um produto ao carrinho.");return;}
  const lines=cart.map(p=>`${p.quantity}x ${p.name} - ${money(p.price*p.quantity)}`);
  const total=cart.reduce((s,p)=>s+p.price*p.quantity,0);
  const msg=`Olá! Gostaria de fazer este pedido na Estação dos Sabores:\n\n${lines.join("\n")}\n\nTotal dos produtos: ${money(total)}\n\nPor favor, confirme a disponibilidade e o valor da entrega.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
});
renderCategories();renderProducts();renderCart();