import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useParams } from 'react-router-dom';
import { useBasket } from './store/BasketContext';

function Navigation() {
  const { itemCount } = useBasket();
  return <header className="site-nav">
    <Link to="/" className="wordmark">NOVA<span>CART</span></Link>
    <nav><Link to="/">Shop</Link><Link to="/basket">Basket <b className="basket-count">{itemCount}</b></Link></nav>
  </header>;
}

function ProductCard({ product }) {
  const { addItem } = useBasket();
  return <article className="product-card">
    <Link className="product-image" to={`/item/${product.id}`}>
      <img src={product.image} alt={product.title} loading="lazy" />
    </Link>
    <div className="product-meta"><span>{product.category}</span><span>★ {product.rating?.rate ?? '—'}</span></div>
    <Link className="product-name" to={`/item/${product.id}`}>{product.title}</Link>
    <div className="product-bottom"><strong>${product.price.toFixed(2)}</strong>
      <button onClick={() => addItem(product)}>Add to basket</button></div>
  </article>;
}

function StorePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [order, setOrder] = useState('featured');

  useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch('https://fakestoreapi.com/products'),
          fetch('https://fakestoreapi.com/products/categories')
        ]);
        if (!productResponse.ok || !categoryResponse.ok) throw new Error('The shop could not be reached.');
        const [productData, categoryData] = await Promise.all([
          productResponse.json(), categoryResponse.json()
        ]);
        if (active) { setProducts(productData); setCategories(categoryData); setStatus('ready'); }
      } catch (error) {
        if (active) { setStatus('error'); }
      }
    }
    loadCatalog();
    return () => { active = false; };
  }, []);

  const visibleProducts = useMemo(() => {
    const filtered = products.filter(product =>
      (category === 'all' || product.category === category) &&
      product.title.toLowerCase().includes(query.trim().toLowerCase()));
    if (order === 'price-up') filtered.sort((a,b) => a.price-b.price);
    if (order === 'price-down') filtered.sort((a,b) => b.price-a.price);
    if (order === 'rating') filtered.sort((a,b) => (b.rating?.rate || 0)-(a.rating?.rate || 0));
    return filtered;
  }, [products, category, query, order]);

  return <>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">A FRESH WAY TO SHOP</p>
        <h1>Find the things<br/>that <i>fit your life.</i></h1>
        <p>Everyday essentials, selected for curious minds.</p>
        <a href="#products" className="hero-link">Browse collection ↓</a>
      </div>
      <div className="hero-art"><span>NC</span><small>THE NEW<br/>COLLECTION</small></div>
    </section>
    <main id="products" className="shop-area">
      <div className="shop-title"><div><p className="eyebrow">THE NOVACART EDIT</p><h2>Explore products</h2></div><span>{visibleProducts.length} products</span></div>
      <div className="filter-bar">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search the collection…" aria-label="Search products"/>
        <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Choose category">
          <option value="all">All categories</option>{categories.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
        <select value={order} onChange={e => setOrder(e.target.value)} aria-label="Sort products">
          <option value="featured">Featured</option><option value="price-up">Price: low to high</option>
          <option value="price-down">Price: high to low</option><option value="rating">Top rated</option>
        </select>
      </div>
      {status === 'loading' && <p className="notice">Loading products…</p>}
      {status === 'error' && <div className="notice"><p>We could not load the products.</p><button onClick={() => window.location.reload()}>Try again</button></div>}
      {status === 'ready' && visibleProducts.length === 0 && <p className="notice">No products match your search.</p>}
      {status === 'ready' && <section className="product-grid">{visibleProducts.map(product =>
        <ProductCard key={product.id} product={product}/>)}</section>}
    </main>
  </>;
}

function ItemPage() {
  const { id } = useParams();
  const { addItem } = useBasket();
  const [product, setProduct] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then(response => { if (!response.ok) throw new Error('Not found'); return response.json(); })
      .then(data => { if (active) setProduct(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [id]);
  if (failed) return <main className="notice">Product not found. <Link to="/">Return to shop</Link></main>;
  if (!product) return <main className="notice">Loading product details…</main>;
  return <main className="detail-layout">
    <div className="detail-picture"><img src={product.image} alt={product.title}/></div>
    <div className="detail-copy"><p className="eyebrow">{product.category}</p><h1>{product.title}</h1>
      <p className="rating">★ {product.rating?.rate} · {product.rating?.count} reviews</p>
      <h2>${product.price.toFixed(2)}</h2><p>{product.description}</p>
      <button className="main-button" onClick={() => addItem(product)}>Add to basket</button>
      <p><Link to="/">← Back to products</Link></p>
    </div>
  </main>;
}

function BasketPage() {
  const { items, setQuantity, removeItem, subtotal } = useBasket();
  return <main className="basket-page"><p className="eyebrow">YOUR PICKS</p><h1>Shopping basket</h1>
    {items.length === 0 ? <div className="notice">Your basket is empty. <Link to="/">Start shopping</Link>.</div> :
      <><div className="basket-items">{items.map(item => <article className="basket-row" key={item.id}>
        <img src={item.image} alt={item.title}/><div className="basket-name"><b>{item.title}</b><small>${item.price.toFixed(2)} each</small></div>
        <div className="quantity"><button onClick={() => setQuantity(item.id,item.quantity-1)} aria-label="Decrease quantity">−</button>
          <span>{item.quantity}</span><button onClick={() => setQuantity(item.id,item.quantity+1)} aria-label="Increase quantity">＋</button></div>
        <button className="remove-link" onClick={() => removeItem(item.id)}>Remove</button>
      </article>)}</div><div className="basket-total"><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div></>}
  </main>;
}

function MissingPage() { return <main className="notice"><h1>Page not found</h1><Link to="/">Go to the shop</Link></main>; }

export default function App() {
  return <><Navigation/><Routes>
    <Route path="/" element={<StorePage/>}/><Route path="/item/:id" element={<ItemPage/>}/>
    <Route path="/basket" element={<BasketPage/>}/><Route path="*" element={<MissingPage/>}/>
  </Routes><footer className="site-footer">NOVACART · Find your everyday.</footer></>;
}
