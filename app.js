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
let selectedPizzaGroups=[], selectedPizzaSize=null, selectedPizzaFlavors=[];
const normalizeFlavor=name=>String(name).normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().trim();
const hasSpecialFlavor=()=>selectedPizzaFlavors.some(name=>PIZZA_ESP.some(special=>normalizeFlavor(name)===normalizeFlavor(special)));
const isSpecialPizza=()=>selectedPizzaGroups.includes("Especiais")||hasSpecialFlavor();
const selectedPizzaPrices=()=>isSpecialPizza()?ESP_PRICES:TRAD_PRICES;
function renderProducts(){
  if(activeCategory==="Pizzas"){renderPizzaBuilder();return;}
  if(activeCategory==="Picolés"){
    productsEl.innerHTML='<div class="category-note"><h3>Picolés</h3><p>Esta aba já está preparada. Falta inserir os nomes e preços exatos dos sabores para não publicar informações erradas.</p></div>';return;
  }
  const list=PRODUCTS.filter(p=>p.category===activeCategory);
  productsEl.innerHTML=list.map(p=>`<article class="product-card"><div class="product-art" aria-hidden="true">${p.emoji}</div><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p><div class="product-bottom"><span class="price">${p.unit?money(p.price)+"/"+p.unit:money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="Adicionar ${escapeHtml(p.name)}">+</button></div></div></article>`).join("")||'<p class="empty-menu">Nenhum produto cadastrado nesta categoria.</p>';
}
function renderPizzaBuilder(){
  const groups=[{name:"Tradicionais",icon:"🍕",from:50},{name:"Especiais",icon:"⭐",from:60},{name:"Doces",icon:"🍫",from:50}];
  const flavors=[...(selectedPizzaGroups.includes("Tradicionais")?PIZZA_TRAD:[]),...(selectedPizzaGroups.includes("Especiais")?PIZZA_ESP:[]),...(selectedPizzaGroups.includes("Doces")?PIZZA_DOCE:[])];
  const prices=selectedPizzaPrices();
  const groupCards=groups.map(g=>`<button class="pizza-category-card ${selectedPizzaGroups.includes(g.name)?"active":""}" data-pizza-group="${g.name}" aria-pressed="${selectedPizzaGroups.includes(g.name)}"><span>${g.icon}</span><strong>${g.name==="Tradicionais"?"Pizza tradicional":g.name==="Especiais"?"Pizza especial":"Pizza doce"}</strong><small>${g.name==="Doces"?"Mesmo valor das tradicionais":"Preços a partir de "+money(g.from)}</small></button>`).join("");
  const sizes=selectedPizzaGroups.length?PIZZA_SIZES.map((name,i)=>`<button class="pizza-size-card ${selectedPizzaSize===i?"active":""}" data-pizza-size="${i}" aria-pressed="${selectedPizzaSize===i}">${pizzaIcon(PIZZA_SLICES[i])}<strong>${name}</strong><span>${money(prices[i])}</span><small>${PIZZA_SLICES[i]} fatias${i>=2?" bem servidas":""}</small></button>`).join(""):'<p class="pizza-hint">Selecione primeiro o tipo de pizza para ver os tamanhos.</p>';
  const flavorCards=selectedPizzaGroups.length?flavors.map(name=>`<button class="pizza-flavor-card ${selectedPizzaFlavors.includes(name)?"active":""}" data-flavor="${escapeHtml(name)}" aria-pressed="${selectedPizzaFlavors.includes(name)}"><strong>${escapeHtml(name)}</strong><small>${selectedPizzaFlavors.includes(name)?"Selecionado ✓":"Selecionar sabor"}</small></button>`).join(""):'<p class="pizza-hint">Os sabores aparecerão depois que você escolher o tipo de pizza.</p>';
  const price=selectedPizzaSize===null?0:prices[selectedPizzaSize];
  const ready=selectedPizzaGroups.length>0&&selectedPizzaSize!==null&&selectedPizzaFlavors.length>0;
  productsEl.innerHTML=`
    <div class="pizza-builder">
      <div class="pizza-category-grid">${groupCards}</div>
      <section class="pizza-step"><h2>2. Escolha o tamanho</h2><div class="pizza-size-grid">${sizes}</div></section>
      <section class="pizza-step"><h2>3. Escolha os sabores</h2><p class="pizza-hint">Você pode misturar sabores doces, tradicionais e especiais. Até quatro sabores por pizza. Se escolher um sabor especial, vale o preço de pizza especial.</p><div class="pizza-flavor-grid">${flavorCards}</div></section>
      <section class="pizza-summary"><p class="summary-kicker">SUA PIZZA</p><h3>${selectedPizzaSize===null?"Nenhum tamanho":PIZZA_SIZES[selectedPizzaSize]}</h3><p>${selectedPizzaFlavors.length?selectedPizzaFlavors.join(" • "):"Nenhum sabor selecionado."}</p><span class="summary-price-label">Valor da pizza</span><strong class="summary-price">${money(price)}</strong><button class="primary-button pizza-add-button" data-add-custom-pizza ${ready?"":"disabled"}>Adicionar pizza ao carrinho</button></section>
    </div>`;
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function addToCart(id){
  const p=PRODUCTS.find(x=>x.id===id);if(!p)return;
  const key=id, item=cart.find(x=>x.key===key);
  item?item.quantity++:cart.push({key,id,name:p.name,price:p.price,quantity:1,unit:p.unit||""});renderCart();
}
function addCustomPizza(){
  if(!selectedPizzaGroups.length||selectedPizzaSize===null||!selectedPizzaFlavors.length)return;
  const isSweet=selectedPizzaGroups.includes("Doces");
  const isSpecial=isSpecialPizza();
  const prices=selectedPizzaPrices();
  const price=prices[selectedPizzaSize];
  const hasSavory=selectedPizzaGroups.includes("Tradicionais")||selectedPizzaGroups.includes("Especiais");
  const groupLabel=isSweet&&hasSavory?"Pizza mista":isSweet?"Pizza doce":isSpecial?"Pizza especial":"Pizza tradicional";
  const name=`${groupLabel} - ${PIZZA_SIZES[selectedPizzaSize]} (${PIZZA_SLICES[selectedPizzaSize]} fatias): ${selectedPizzaFlavors.join(", ")}`;
  const key="custom-"+Date.now();
  cart.push({key,id:key,name,price,quantity:1});
  renderCart();
  selectedPizzaGroups=[];selectedPizzaSize=null;selectedPizzaFlavors=[];renderProducts();
}
function changeQuantity(key,delta){const item=cart.find(x=>x.key===key);if(!item)return;item.quantity+=delta;if(item.quantity<=0)cart=cart.filter(x=>x.key!==key);renderCart();}
function renderCart(){
  const count=cart.reduce((s,x)=>s+x.quantity,0);
  document.querySelector("#cart-count").textContent=count;
  const floatingCount=document.querySelector("#floating-cart-count");
  if(floatingCount)floatingCount.textContent=count===1?"1 item":`${count} itens`;
  cartItemsEl.innerHTML=cart.length?cart.map(p=>`<div class="cart-line"><div><strong>${escapeHtml(p.name)}</strong><small>${money(p.price)} ${p.unit?"/"+p.unit:"cada"}</small></div><div class="quantity"><button data-change="${p.key}" data-delta="-1">−</button><strong>${p.quantity}</strong><button data-change="${p.key}" data-delta="1">+</button></div></div>`).join(""):'<p class="cart-empty">Seu carrinho está vazio.</p>';
  document.querySelector("#cart-total").textContent=money(cart.reduce((s,p)=>s+p.price*p.quantity,0));
}
function openCart(){document.querySelector("#cart-overlay").hidden=false;}
function closeCart(){document.querySelector("#cart-overlay").hidden=true;}
categoriesEl.addEventListener("click",e=>{const c=e.target.closest("[data-category]");const g=e.target.closest("[data-pizza-group]");if(c){activeCategory=c.dataset.category;renderCategories();renderProducts();}if(g){activePizzaGroup=g.dataset.pizzaGroup;renderProducts();}});
productsEl.addEventListener("click",e=>{
  const group=e.target.closest("[data-pizza-group]");if(group){const name=group.dataset.pizzaGroup;selectedPizzaGroups=selectedPizzaGroups.includes(name)?selectedPizzaGroups.filter(x=>x!==name):[...selectedPizzaGroups,name];selectedPizzaSize=null;selectedPizzaFlavors=[];renderProducts();return;}
  const size=e.target.closest("[data-pizza-size]");if(size){selectedPizzaSize=Number(size.dataset.pizzaSize);renderProducts();return;}
  const flavor=e.target.closest("[data-flavor]");if(flavor){const name=flavor.dataset.flavor;if(selectedPizzaFlavors.includes(name))selectedPizzaFlavors=selectedPizzaFlavors.filter(x=>x!==name);else if(selectedPizzaFlavors.length<4)selectedPizzaFlavors.push(name);else alert("Você pode escolher no máximo quatro sabores.");renderProducts();return;}
  if(e.target.closest("[data-add-custom-pizza]")){addCustomPizza();return;}
  const b=e.target.closest("[data-add]");if(b)addToCart(b.dataset.add);
});
cartItemsEl.addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(b)changeQuantity(b.dataset.change,Number(b.dataset.delta));});
document.querySelector("#open-cart").addEventListener("click",openCart);document.querySelector("#floating-cart").addEventListener("click",openCart);document.querySelector("#close-cart").addEventListener("click",closeCart);
document.querySelector("#cart-overlay").addEventListener("click",e=>{if(e.target.id==="cart-overlay")closeCart();});
document.querySelector("#checkout").addEventListener("click",()=>{
  if(!cart.length){alert("Adicione pelo menos um produto ao carrinho.");return;}
  const lines=cart.map(p=>`${p.quantity}x ${p.name} - ${money(p.price*p.quantity)}`);
  const total=cart.reduce((s,p)=>s+p.price*p.quantity,0);
  const msg=`Olá! Gostaria de fazer este pedido na Estação dos Sabores:\n\n${lines.join("\n")}\n\nTotal dos produtos: ${money(total)}\n\nPor favor, confirme a disponibilidade e o valor da entrega.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
});
renderCategories();renderProducts();renderCart();