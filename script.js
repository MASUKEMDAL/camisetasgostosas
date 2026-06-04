let cart = 0;

function addCart(produto){

cart++;

document.getElementById("cart-count")
.innerText = cart;

alert(produto + " adicionado ao carrinho!");

}