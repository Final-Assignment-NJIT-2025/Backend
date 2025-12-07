const express = require("express")
const cors = require("cors")

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

const products = [
  {
    id: 1,
    name: 'Super Mario Bros',
    price: 30.00,
    description: 'Super Mario is a platform game series developed and published by Nintendo and starring their mascot, Mario. The series was created by Japanese game designer Shigeru Miyamoto and is the flagship series of the greater Mario franchise',
    image: 'https://i.redd.it/goy7hj5pzroa1.jpg'
  },
  {
    id: 2,
    name: 'Crash Bandicoot',
    price: 35.00,
    description: 'Crash Bandicoot is a video game franchise originally developed by Naughty Dog as an exclusive for Sonys PlayStation console. It has seen numerous installments created by various developers and published on multiple platforms.',
    image: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/44/Crash_Bandicoot_Cover.png/250px-Crash_Bandicoot_Cover.png'
  },
  {
    id: 3,
    name: 'Pacman',
    price: 15.00,
    description: 'Pac-Man, originally called Puck Man in Japan, is a 1980 maze video game developed and published by Namco for arcades. In North America, the game was released by Midway Manufacturing as part of its licensing agreement with Namco America.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Pac-Man_gameplay.png'
  },
  {
    id: 4,
    name: 'Metal Slug',
    price: 25.00,
    description: 'Metal Slug is a Japanese multimedia franchise and run and gun video game series originally created by Nazca Corporation before merging with SNK in 1996 after the completion of the first game in the series.',
    image: 'https://upload.wikimedia.org/wikipedia/it/d/d1/Metal_Slug.png'
  },
  {
    id: 5,
    name: 'Resident evil 2',
    price: 45.00,
    description: 'Resident Evil 2 is a 2019 survival horror game developed and published by Capcom. A remake of the 1998 game Resident Evil 2, it was released for PlayStation 4, Windows, and Xbox One in January 2019 and for Amazon Luna, PlayStation 5, Xbox Series X/S and Nintendo Switch in 2022.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZZxPlqR8F_VrvILKygK1cfHt_RBzIDtmGOg&s'
  }
]

let selectedProduct = null
let cart = []
let orders = []

app.get("/api/products", (req, res) => {
    res.json(products)
})

app.post("/api/select-product", (req, res) => {
    const product = req.body
    selectedProduct = product
    res.json({
        message: "Product selected successfully",
        product: selectedProduct
    })
})

app.get("/api/selected-product", (req, res) =>{
    if(!selectedProduct){
        return res.status(404).json({
            message: "No product selected yet"
        })
    }
    res.json(selectedProduct)
})

app.post("/api/submit-order", (req, res) =>{
    const orderData = req.body; 
    console.log('Order received:', orderData);

    res.json({ message: 'Your item will be delivered soon.' });
})

function findProductById(productId) {
  return products.find(p => p.id === productId);
}

app.get('/api/cart', (req, res) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ items: cart, total });
});

app.post('/api/cart/add', (req, res) => {
  const { productId, quantity } = req.body;

  const product = findProductById(productId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const qty = quantity && quantity > 0 ? quantity : 1;

  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: qty
    });
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ message: 'Product added to cart', items: cart, total });
});

app.put('/api/cart/update', (req, res) => {
  const { productId, quantity } = req.body;

  const item = cart.find(i => i.productId === productId);
  if (!item) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  if (quantity <= 0) {
    cart = cart.filter(i => i.productId !== productId);
  } else {
    item.quantity = quantity;
  }

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ message: 'Cart updated', items: cart, total });
});

app.delete('/api/cart/remove/:productId', (req, res) => {
  const productId = parseInt(req.params.productId, 10);
  cart = cart.filter(i => i.productId !== productId);

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  res.json({ message: 'Item removed', items: cart, total });
});

app.post('/api/order', (req, res) => {
  const { items, total, customer } = req.body;

  const order = {
    id: orders.length + 1,
    items,
    total,
    customer: customer || null,
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  cart = [];

  res.json({
    message: 'Your item will be delivered soon.',
    orderId: order.id
  });
});


app.listen(PORT, () => {
  console.log(`Running`);
});