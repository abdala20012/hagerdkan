import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { ShoppingBag, Heart, MessageCircle, Search, Menu, X, Plus, LayoutDashboard, Trash2, Loader2, AlertCircle } from 'lucide-react';
import './styles.css';

const WHATSAPP_NUMBER = '201000178509';
const FACEBOOK_URL = 'https://www.facebook.com/share/1NfJdE8b83/?mibextid=wwXIfr';
const INSTAGRAM_URL = 'https://www.instagram.com/dknlst.hjwr';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || '123456';
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const demoProducts = [
  { id: 1, name: 'فستان بناتي وردي', price: 450, category: 'فساتين', image_url: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80', description: 'فستان ناعم بخامة مريحة وشكل شيك.', sizes: ['S','M','L'], is_available: true },
  { id: 2, name: 'طقم كاجوال بناتي', price: 620, category: 'أطقم', image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80', description: 'طقم عملي مناسب للخروجات اليومية.', sizes: ['M','L','XL'], is_available: true },
  { id: 3, name: 'بلوزة أنيقة', price: 280, category: 'بلوزات', image_url: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80', description: 'بلوزة شيك بألوان هادية.', sizes: ['S','M','L'], is_available: true },
  { id: 4, name: 'جيب بناتي', price: 350, category: 'جيبات', image_url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80', description: 'جيب ناعمة تكمل أي لوك.', sizes: ['S','M','L'], is_available: true }
];

function emptyForm(){ return { name:'', price:'', category:'', image_url:'', description:'', sizes:'', is_available:true }; }
function productWhatsapp(product){ const text = `مرحبًا، عايزة أطلب من دكان الست هاجر:\nالمنتج: ${product.name}\nالسعر: ${product.price} جنيه`; return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`; }
function customerWhatsapp(order){ const phone = String(order.phone || '').replace(/[^0-9]/g,''); const eg = phone.startsWith('20') ? phone : `20${phone.replace(/^0/,'')}`; const text = `مرحبًا ${order.customer_name || ''}، بخصوص طلبك من دكان الست هاجر. إجمالي الطلب ${order.total} جنيه.`; return `https://wa.me/${eg}?text=${encodeURIComponent(text)}`; }

function App(){
  const [products,setProducts] = useState(demoProducts);
  const [orders,setOrders] = useState([]);
  const [cart,setCart] = useState([]);
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('الكل');
  const [page,setPage] = useState('store');
  const [mobileMenu,setMobileMenu] = useState(false);
  const [form,setForm] = useState(emptyForm());
  const [editingId,setEditingId] = useState(null);
  const [loading,setLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [error,setError] = useState('');
  const [adminPassword,setAdminPassword] = useState('');
  const [admin,setAdmin] = useState(false);
  const [checkout,setCheckout] = useState({ customer_name:'', phone:'', address:'' });

  useEffect(()=>{ loadProducts(); loadOrders(); },[]);

  async function loadProducts(){ if(!supabase) return; setLoading(true); const {data,error}=await supabase.from('products').select('*').order('created_at',{ascending:false}); if(error) setError('حصلت مشكلة في تحميل المنتجات'); else setProducts(data || []); setLoading(false); }
  async function loadOrders(){ if(!supabase) return; const {data}=await supabase.from('orders').select('*').order('created_at',{ascending:false}); if(data) setOrders(data); }

  const categories = ['الكل', ...new Set(products.map(p=>p.category).filter(Boolean))];
  const filtered = useMemo(()=>products.filter(p=>`${p.name||''} ${p.category||''} ${p.description||''}`.toLowerCase().includes(query.toLowerCase()) && (category==='الكل' || p.category===category) && p.is_available!==false),[products,query,category]);
  const cartTotal = cart.reduce((sum,item)=>sum + Number(item.price) * item.quantity,0);
  const totalSales = orders.reduce((sum,o)=>sum + Number(o.total || 0),0);
  const newOrders = orders.filter(o=>(o.status || 'new') === 'new').length;

  function addToCart(product){ setCart(cur=>{ const exists=cur.find(i=>i.id===product.id); return exists ? cur.map(i=>i.id===product.id?{...i,quantity:i.quantity+1}:i) : [...cur,{...product,quantity:1}]; }); }
  function removeFromCart(id){ setCart(cur=>cur.filter(i=>i.id!==id)); }
  async function submitOrder(){ if(!cart.length) return alert('السلة فارغة'); if(!checkout.customer_name || !checkout.phone) return alert('اكتبي الاسم ورقم الهاتف'); const payload={...checkout, products:cart, total:cartTotal, status:'new'}; if(!supabase){ setOrders(cur=>[{...payload,id:Date.now()},...cur]); setCart([]); setCheckout({customer_name:'',phone:'',address:''}); return alert('تم إرسال الطلب تجريبيًا'); } const {data,error}=await supabase.from('orders').insert(payload).select().single(); if(error) setError('حصلت مشكلة أثناء إرسال الطلب'); else { setOrders(cur=>[data,...cur]); setCart([]); setCheckout({customer_name:'',phone:'',address:''}); alert('تم إرسال الطلب بنجاح'); } }

  function login(e){ e.preventDefault(); if(adminPassword===ADMIN_PASSWORD){ setAdmin(true); setAdminPassword(''); } else alert('كلمة السر غير صحيحة'); }
  function startEdit(p){ setEditingId(p.id); setForm({ name:p.name||'', price:p.price||'', category:p.category||'', image_url:p.image_url||'', description:p.description||'', sizes:(p.sizes||[]).join(','), is_available:p.is_available!==false }); window.scrollTo({top:0,behavior:'smooth'}); }
  function cancelEdit(){ setEditingId(null); setForm(emptyForm()); }

  async function uploadImage(e){ const file=e.target.files?.[0]; if(!file) return; if(!supabase){ const reader=new FileReader(); reader.onload=()=>setForm(cur=>({...cur,image_url:reader.result})); reader.readAsDataURL(file); return; } setUploading(true); const path=`products/${Date.now()}-${file.name}`; const {error}=await supabase.storage.from('product-images').upload(path,file,{cacheControl:'3600',upsert:false}); if(error){ setError('تأكد من إنشاء bucket باسم product-images وخليه Public'); setUploading(false); return; } const {data}=supabase.storage.from('product-images').getPublicUrl(path); setForm(cur=>({...cur,image_url:data.publicUrl})); setUploading(false); }

  async function saveProduct(e){ e.preventDefault(); if(!form.name || !form.price || !form.category) return alert('اكتب اسم المنتج والسعر والقسم'); const payload={ name:form.name, price:Number(form.price), category:form.category, image_url:form.image_url || 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80', description:form.description || 'منتج جديد من دكان الست هاجر.', sizes:form.sizes?form.sizes.split(',').map(s=>s.trim()).filter(Boolean):['S','M','L'], is_available:form.is_available}; setSaving(true); if(!supabase){ if(editingId) setProducts(cur=>cur.map(p=>p.id===editingId?{...p,...payload}:p)); else setProducts(cur=>[{...payload,id:Date.now()},...cur]); setForm(emptyForm()); setEditingId(null); setSaving(false); return; } const q = editingId ? supabase.from('products').update(payload).eq('id',editingId).select().single() : supabase.from('products').insert(payload).select().single(); const {data,error}=await q; if(error) setError('حصلت مشكلة أثناء حفظ المنتج'); else { setProducts(cur=>editingId?cur.map(p=>p.id===editingId?data:p):[data,...cur]); setForm(emptyForm()); setEditingId(null); } setSaving(false); }
  async function deleteProduct(id){ if(!confirm('متأكد من حذف المنتج؟')) return; if(!supabase){ setProducts(cur=>cur.filter(p=>p.id!==id)); return; } const {error}=await supabase.from('products').delete().eq('id',id); if(error) setError('حصلت مشكلة أثناء حذف المنتج'); else setProducts(cur=>cur.filter(p=>p.id!==id)); }
  async function updateOrderStatus(id,status){ if(!supabase){ setOrders(cur=>cur.map(o=>o.id===id?{...o,status}:o)); return; } const {data,error}=await supabase.from('orders').update({status}).eq('id',id).select().single(); if(error) setError('حصلت مشكلة أثناء تحديث الطلب'); else setOrders(cur=>cur.map(o=>o.id===id?data:o)); }
  async function deleteOrder(id){ if(!confirm('متأكد من حذف الطلب؟')) return; if(!supabase){ setOrders(cur=>cur.filter(o=>o.id!==id)); return; } const {error}=await supabase.from('orders').delete().eq('id',id); if(error) setError('حصلت مشكلة أثناء حذف الطلب'); else setOrders(cur=>cur.filter(o=>o.id!==id)); }

  return <div dir="rtl" className="app">
    <header className="header">
      <button className="brand" onClick={()=>setPage('store')}><img src="/logo.png" alt="دكان الست هاجر"/><span>ملابس بناتي بذوق راقي</span></button>
      <nav className="nav"><button onClick={()=>setPage('store')}>المتجر</button><a href="#products">المنتجات</a><button onClick={()=>setPage('admin')}>لوحة التحكم</button></nav>
      <div className="social"><a href={FACEBOOK_URL} target="_blank"><span>f</span></a><a href={INSTAGRAM_URL} target="_blank"><span>◎</span></a><a className="wa" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank">واتساب</a></div>
      <button className="menu" onClick={()=>setMobileMenu(!mobileMenu)}>{mobileMenu?<X/>:<Menu/>}</button>
    </header>
    {mobileMenu && <div className="mobile"><button onClick={()=>setPage('store')}>المتجر</button><button onClick={()=>setPage('admin')}>لوحة التحكم</button><a href={`https://wa.me/${WHATSAPP_NUMBER}`}>واتساب</a></div>}
    {error && <div className="error"><AlertCircle/> {error}</div>}
    {!supabase && <div className="note">شغال حاليًا ببيانات تجريبية. ضيف مفاتيح Supabase في ملف .env للحفظ الحقيقي.</div>}

    {page === 'store' ? <main>
      <section className="hero"><div><div className="pill">أحدث تشكيلات الملابس البناتي</div><h1>دكان الست هاجر<br/>أشيك ملابس بناتي بذوق راقي</h1><p>اختاري لبسك بسهولة، شوفي التفاصيل، واطلبي مباشرة على واتساب.</p><div className="heroBtns"><a href="#products">تسوقي الآن</a><a href={`https://wa.me/${WHATSAPP_NUMBER}`}>كلمينا واتساب</a></div></div><img src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=80" alt="بناتي"/></section>
      <div className="ticker">✨ خصومات الصيف وصلت ✨ خامات ممتازة ✨ شحن سريع ✨ عروض خاصة ✨</div>
      <section className="categories"><Card icon="👗" title="فساتين بناتي" text="أحدث موديلات الفساتين"/><Card icon="👜" title="أطقم كاجوال" text="ملابس يومية شيك"/><Card icon="🎀" title="إكسسوارات" text="تفاصيل تكمل اللوك"/><Card icon="✨" title="عروض خاصة" text="خصومات على أحدث القطع"/></section>
      <section className="promo"><div><span>كولكشن الصيف الجديد 🌸</span><h2>دلعي نفسك بأحدث صيحات الموضة البناتي</h2><p>خامات مريحة، ألوان ناعمة، وتصميمات شيك تخلي كل قطعة مميزة.</p><a href="#products">تسوقي الآن</a></div><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80" alt="كولكشن"/></section>
      <section id="products" className="products"><div className="sectionHead"><div><h2>المنتجات</h2><p>اختاري المنتج واضغطي اطلبي الآن.</p></div><div className="filters"><div><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحثي عن منتج..."/></div><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></div></div>{loading?<Loader2 className="spin"/>:<div className="gridProducts">{filtered.map(product=><article className="product" key={product.id}><div className="imgBox"><b>جديد ✨</b><img src={product.image_url} alt={product.name}/><button><Heart size={20}/></button></div><div className="pBody"><div className="price"><span>{product.category}</span><strong>{product.price} جنيه</strong></div><h3>{product.name}</h3><p>{product.description}</p><div className="sizes">{(product.sizes||[]).map(s=><small key={s}>{s}</small>)}</div><button className="outline" onClick={()=>addToCart(product)}>أضيفي للسلة</button><a className="buy" href={productWhatsapp(product)} target="_blank"><MessageCircle size={18}/> اطلبي الآن</a></div></article>)}</div>}</section>
      <Cart cart={cart} total={cartTotal} checkout={checkout} setCheckout={setCheckout} removeFromCart={removeFromCart} submitOrder={submitOrder}/>
      <FooterBlocks/>
    </main> : !admin ? <main className="login"><form onSubmit={login}><LayoutDashboard/><h2>دخول لوحة التحكم</h2><input type="password" value={adminPassword} onChange={e=>setAdminPassword(e.target.value)} placeholder="كلمة السر"/><button>دخول</button><p> : </p></form></main> : <Admin products={products} orders={orders} form={form} setForm={setForm} editingId={editingId} saveProduct={saveProduct} cancelEdit={cancelEdit} uploadImage={uploadImage} uploading={uploading} saving={saving} startEdit={startEdit} deleteProduct={deleteProduct} updateOrderStatus={updateOrderStatus} deleteOrder={deleteOrder} customerWhatsapp={customerWhatsapp} totalSales={totalSales} newOrders={newOrders} setPage={setPage} logout={()=>{setAdmin(false);setPage('store')}}/>}
    <a className="floatWa" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank">💬 اطلبي الآن</a>
    <footer>© {new Date().getFullYear()} دكان الست هاجر - جميع الحقوق محفوظة</footer>
  </div>;
}

function Card({icon,title,text}){ return <div className="cat"><span>{icon}</span><h3>{title}</h3><p>{text}</p></div>; }
function Cart({cart,total,checkout,setCheckout,removeFromCart,submitOrder}){ return <section className="cart"><h2>سلة المشتريات</h2>{!cart.length?<p>لا توجد منتجات في السلة.</p>:<><div className="cartItems">{cart.map(item=><div className="cartItem" key={item.id}><img src={item.image_url}/><div><h3>{item.name}</h3><p>الكمية: {item.quantity} × {item.price} جنيه</p></div><button onClick={()=>removeFromCart(item.id)}>حذف</button></div>)}</div><div className="checkout"><h3>الإجمالي: {total} جنيه</h3><input placeholder="الاسم" value={checkout.customer_name} onChange={e=>setCheckout({...checkout,customer_name:e.target.value})}/><input placeholder="رقم الهاتف" value={checkout.phone} onChange={e=>setCheckout({...checkout,phone:e.target.value})}/><input placeholder="العنوان" value={checkout.address} onChange={e=>setCheckout({...checkout,address:e.target.value})}/><button onClick={submitOrder}>تأكيد الطلب</button></div></>}</section>; }
function FooterBlocks(){ return <><section className="insta"><div><h2>تابعينا على إنستجرام 🌸</h2><p>أحدث التصويرات والكولكشن الجديد أول بأول</p></div><a href={INSTAGRAM_URL} target="_blank">@dknlst.hjwr</a><div className="instaGrid"><img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"/><img src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80"/><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80"/><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80"/></div></section><section className="reviews"><h2>آراء عميلاتنا 💖</h2><div><Card icon="🌸" title="سارة محمد" text="الخامة تحفة واللون أجمل من الصور."/><Card icon="🎀" title="منة الله" text="الطلب وصل بسرعة جدًا."/><Card icon="✨" title="هاجر أحمد" text="اللبس شيك وكل الناس سألتني عليه."/></div></section><section className="features"><Card icon="🚚" title="شحن سريع" text="توصيل لجميع المحافظات"/><Card icon="💖" title="خامات ممتازة" text="أفضل جودة بأفضل سعر"/><Card icon="📱" title="طلب سهل" text="اطلبي من خلال واتساب"/></section></>; }
function Admin({products,orders,form,setForm,editingId,saveProduct,cancelEdit,uploadImage,uploading,saving,startEdit,deleteProduct,updateOrderStatus,deleteOrder,customerWhatsapp,totalSales,newOrders,setPage,logout}){ return <main className="admin"><div className="adminTop"><div><h2>لوحة التحكم</h2><p>إدارة المنتجات والطلبات.</p></div><button onClick={()=>setPage('store')}>عرض المتجر</button><button onClick={logout}>تسجيل خروج</button></div><div className="stats"><Card title="عدد المنتجات" text={products.length}/><Card title="عدد الطلبات" text={orders.length}/><Card title="طلبات جديدة" text={newOrders}/><Card title="إجمالي المبيعات" text={`${totalSales} جنيه`}/></div><div className="adminGrid"><form onSubmit={saveProduct} className="adminForm"><h3><Plus/> {editingId?'تعديل منتج':'إضافة منتج'}</h3><input placeholder="اسم المنتج" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input placeholder="السعر" type="number" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/><input placeholder="القسم" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/><input placeholder="رابط الصورة" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/><label>{uploading?'جاري رفع الصورة...':'رفع صورة من الجهاز'}<input type="file" accept="image/*" onChange={uploadImage}/></label>{form.image_url&&<img src={form.image_url} className="preview"/>}<input placeholder="المقاسات S,M,L" value={form.sizes} onChange={e=>setForm({...form,sizes:e.target.value})}/><textarea placeholder="وصف المنتج" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><button disabled={saving}>{saving?<Loader2 className="spin"/>:editingId?'حفظ التعديل':'إضافة المنتج'}</button>{editingId&&<button type="button" onClick={cancelEdit}>إلغاء التعديل</button>}</form><div className="adminList"><h3>كل المنتجات</h3>{products.map(p=><div className="listItem" key={p.id}><img src={p.image_url}/><div><b>{p.name}</b><p>{p.category} - {p.price} جنيه</p></div><button onClick={()=>startEdit(p)}>تعديل</button><button onClick={()=>deleteProduct(p.id)}><Trash2 size={18}/></button></div>)}</div></div><div className="orders"><h3>الطلبات</h3>{!orders.length?<p>لا توجد طلبات حتى الآن.</p>:orders.map(o=><div className="order" key={o.id}><div className="orderTop"><div><h4>{o.customer_name}</h4><p>{o.phone}</p><p>{o.address}</p></div><select value={o.status||'new'} onChange={e=>updateOrderStatus(o.id,e.target.value)}><option value="new">جديد</option><option value="processing">قيد التجهيز</option><option value="delivered">تم التسليم</option><option value="cancelled">ملغي</option></select><strong>{o.total} جنيه</strong></div><div>{(o.products||[]).map(item=><p key={`${o.id}-${item.id}`}>{item.name} - الكمية: {item.quantity} - السعر: {item.price} جنيه</p>)}</div><a href={customerWhatsapp(o)} target="_blank">واتساب العميل</a><button onClick={()=>deleteOrder(o.id)}>حذف الطلب</button></div>)}</div></main>; }

createRoot(document.getElementById('root')).render(<App/>);
