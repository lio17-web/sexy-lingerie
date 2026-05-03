import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { supabase, Order, OrderItem } from '../lib/supabase';

/* ================= TYPES ================= */

type Status =
  | 'En attente'
  | 'Confirmé'
  | 'En livraison'
  | 'Livré'
  | 'Annulé';

type StatusFilter = 'all' | Status;

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  images: string[];
  sizes: string[];
};

/* ================= COLORS ================= */

const STATUS_COLOR: any = {
  'En attente': 'bg-yellow-100 text-yellow-700',
  'Confirmé': 'bg-blue-100 text-blue-700',
  'En livraison': 'bg-purple-100 text-purple-700',
  'Livré': 'bg-green-100 text-green-700',
  'Annulé': 'bg-red-100 text-red-700',
};

export default function AdminPage() {

  /* ================= AUTH ================= */
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<boolean | null>(null);

  /* ================= ORDERS ================= */
  const [orders, setOrders] = useState<(Order & { order_items: OrderItem[] })[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  /* ================= PRODUCTS ================= */
  const [products, setProducts] = useState<Product[]>([]);
  const [pName, setPName] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pSizes, setPSizes] = useState<string[]>([]);
  const [pImage, setPImage] = useState<File | null>(null);

  /* ================= SESSION ================= */

  useEffect(() => {
    // 🔥 FORCE LOGIN
    supabase.auth.signOut();

    supabase.auth.getSession().then(({ data }) => {
      setSession(!!data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(!!s);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      loadOrders();
      loadProducts();
    }
  }, [session]);

  /* ================= ORDERS ================= */

  const loadOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (data) setOrders(data as any);
  };

  const updateOrderStatus = async (id: string, status: Status) => {
    setUpdatingId(id);

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setOrders(prev =>
        prev.map(o => o.id === id ? { ...o, status } : o)
      );
    }

    setUpdatingId(null);
  };

  const deleteOrder = async (id: string) => {
    if (!confirm("Supprimer cette commande ?")) return;

    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id);

    if (error) {
      alert(error.message);
    } else {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };

  /* ================= PRODUCTS ================= */

  const loadProducts = async () => {
    const { data } = await supabase.from('products').select('*');
    if (data) setProducts(data);
  };

  const uploadImage = async (file: File) => {
    const fileName = `products/${Date.now()}-${file.name}`;

    const { error } = await supabase.storage
      .from('products')
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return '';
    }

    const { data } = supabase.storage
      .from('products')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const addProduct = async () => {
    if (!pImage) return alert("Image obligatoire");

    const imageUrl = await uploadImage(pImage);

    const { error } = await supabase.from('products').insert({
      name: pName,
      price: Number(pPrice),
      description: pDesc,
      category: pCategory,
      images: [imageUrl],
      sizes: pSizes
    });

    if (!error) {
      loadProducts();
      setPName('');
      setPPrice('');
      setPDesc('');
      setPCategory('');
      setPSizes([]);
      setPImage(null);
    }
  };

  const deleteProduct = async (id: string) => {
    await supabase.from('products').delete().eq('id', id);
    loadProducts();
  };

  const toggleSize = (size: string) => {
    setPSizes(prev =>
      prev.includes(size)
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  /* ================= AUTH ================= */

  const handleLogin = async (e: any) => {
    e.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) alert("Email ou mot de passe incorrect");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(false);
  };

  /* ================= FILTER ================= */

  const filteredOrders = orders.filter(o =>
    statusFilter === 'all' ? true : o.status === statusFilter
  );

  /* ================= LOGIN ================= */

  if (session === null) return <div className="p-10">Loading...</div>;

  if (!session) {
    return (
      <div className="flex justify-center items-center h-screen bg-black">
        <form onSubmit={handleLogin} className="bg-white p-6 space-y-3 w-80">
          <h2 className="text-center font-bold">Admin Login</h2>

          <input
            placeholder="email"
            onChange={e => setEmail(e.target.value)}
            className="border p-2 w-full"
          />

          <input
            type="password"
            placeholder="password"
            onChange={e => setPassword(e.target.value)}
            className="border p-2 w-full"
          />

          <button className="bg-black text-white w-full py-2">
            Login
          </button>
        </form>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="p-4">

      {/* HEADER */}
      <div className="flex justify-between bg-black text-white p-4">
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout}><LogOut /></button>
      </div>

      {/* PRODUCTS FORM */}
      <div className="bg-white p-4 mt-4">
        <h2>Ajouter Produit</h2>

        <input placeholder="Nom" value={pName} onChange={e => setPName(e.target.value)} className="border p-2 w-full mb-2" />
        <input placeholder="Prix" value={pPrice} onChange={e => setPPrice(e.target.value)} className="border p-2 w-full mb-2" />
        <input placeholder="Catégorie" value={pCategory} onChange={e => setPCategory(e.target.value)} className="border p-2 w-full mb-2" />
        <textarea placeholder="Description" value={pDesc} onChange={e => setPDesc(e.target.value)} className="border p-2 w-full mb-2" />

        <input type="file" onChange={e => setPImage(e.target.files?.[0] || null)} />

        <div className="flex gap-2 mt-2">
          {['S','M','L','XL','Standard'].map(s => (
            <button
              key={s}
              onClick={() => toggleSize(s)}
              className={`px-3 py-1 border ${pSizes.includes(s) ? 'bg-black text-white' : ''}`}
            >
              {s}
            </button>
          ))}
        </div>

        <button onClick={addProduct} className="bg-green-600 text-white px-4 py-2 mt-3">
          Ajouter
        </button>
      </div>

      {/* PRODUCTS */}
      <div className="bg-white p-4 mt-4">
        <h2>Produits</h2>

        {products.map(p => (
          <div key={p.id} className="flex justify-between border p-2 mb-2">
            <p>{p.name} - {p.price} DA</p>
            <button onClick={() => deleteProduct(p.id)} className="text-red-500">Delete</button>
          </div>
        ))}
      </div>

      {/* ORDERS */}
      <div className="bg-white p-4 mt-4">
        <h2>Commandes</h2>

        <table className="w-full border mt-3">
          <thead className="bg-gray-100">
            <tr>
              <th>Client</th>
              <th>Téléphone</th>
              <th>Ville</th>
              <th>Total</th>
              <th>État</th>
              <th>Supprimer</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map(o => (
              <tr key={o.id} className="border-t">
                <td>{o.first_name} {o.last_name}</td>
                <td>{o.phone}</td>
                <td>{o.city}</td>
                <td>{o.total} DA</td>

                <td>
                  <span className={`px-2 py-1 rounded text-xs ${STATUS_COLOR[o.status]}`}>
                    {o.status}
                  </span>

                  <select
                    value={o.status}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value as Status)}
                    className="block mt-1 border text-xs"
                  >
                    <option>En attente</option>
                    <option>Confirmé</option>
                    <option>En livraison</option>
                    <option>Livré</option>
                    <option>Annulé</option>
                  </select>
                </td>

                <td>
                  <button
                    onClick={() => deleteOrder(o.id)}
                    className="bg-red-100 text-red-600 px-2 py-1 text-xs rounded"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as StatusFilter)}
          className="border p-2 mt-4"
        >
          <option value="all">Tous</option>
          <option>En attente</option>
          <option>Confirmé</option>
          <option>En livraison</option>
          <option>Livré</option>
          <option>Annulé</option>
        </select>

      </div>

    </div>
  );
}