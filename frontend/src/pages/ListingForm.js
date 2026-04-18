import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

const GEM_TYPES = ['Diamond','Ruby','Sapphire','Emerald','Amethyst','Aquamarine','Topaz','Opal','Pearl','Garnet','Tanzanite','Tourmaline','Alexandrite','Other'];
const CUT_GRADES = ['Excellent','Very Good','Good','Fair','Poor','N/A'];
const CLARITY_GRADES = ['FL','IF','VVS1','VVS2','VS1','VS2','SI1','SI2','I1','I2','I3','N/A'];

const BLANK = {
  name:'', type:'Ruby', description:'', weight:'', cut:'N/A', color:'', clarity:'N/A',
  origin:'', price:'',
  dim_l:'', dim_w:'', dim_d:'',
  cert_has: false, cert_lab:'', cert_report:'',
};

export default function ListingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(BLANK);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/gemstones/${id}`)
      .then(({ data }) => {
        const g = data.data;
        setForm({
          name: g.name, type: g.type, description: g.description || '',
          weight: g.weight, cut: g.cut || 'N/A', color: g.color, clarity: g.clarity || 'N/A',
          origin: g.origin || '', price: g.price,
          dim_l: g.dimensions?.length || '', dim_w: g.dimensions?.width || '', dim_d: g.dimensions?.depth || '',
          cert_has: g.certification?.hasCertification || false,
          cert_lab: g.certification?.lab || '', cert_report: g.certification?.reportNumber || '',
        });
        setExistingImages(g.images || []);
      })
      .catch(() => toast.error('Failed to load listing'))
      .finally(() => setFetching(false));
  }, [id, isEdit]);

  const handle = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries({
        name: form.name, type: form.type, description: form.description,
        weight: form.weight, cut: form.cut, color: form.color, clarity: form.clarity,
        origin: form.origin, price: form.price,
      }).forEach(([k, v]) => fd.append(k, v));

      fd.append('dimensions', JSON.stringify({ length: form.dim_l, width: form.dim_w, depth: form.dim_d }));
      fd.append('certification', JSON.stringify({
        hasCertification: form.cert_has, lab: form.cert_lab, reportNumber: form.cert_report,
      }));

      images.forEach(img => fd.append('images', img));

      if (isEdit) {
        await api.put(`/gemstones/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Listing updated — pending re-approval');
      } else {
        await api.post('/gemstones', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Listing submitted for approval');
      }
      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="spinner" style={{ marginTop:80 }} />;

  const Section = ({ title, children }) => (
    <div style={{ marginBottom:32 }}>
      <p style={{ fontSize:11, fontWeight:600, letterSpacing:'0.12em', textTransform:'uppercase', color:'var(--gold)', marginBottom:16 }}>{title}</p>
      {children}
    </div>
  );

  return (
    <div className="page-container page-content page-enter" style={{ maxWidth:760 }}>
      <div style={{ marginBottom:32 }}>
        <button onClick={() => navigate('/seller/dashboard')} className="btn btn-ghost" style={{ marginBottom:12, paddingLeft:0 }}>
          ← Back
        </button>
        <h1 style={{ fontFamily:'var(--font-display)' }}>{isEdit ? 'Edit Listing' : 'New Gemstone Listing'}</h1>
        <p style={{ color:'var(--text-muted)', marginTop:4 }}>All listings are reviewed before going live.</p>
      </div>

      <form onSubmit={submit}>
        <div className="card" style={{ display:'flex', flexDirection:'column', gap:0 }}>
          {error && (
            <div style={{ background:'rgba(163,48,64,0.12)', border:'1px solid rgba(163,48,64,0.3)', borderRadius:'var(--radius)', padding:'12px 16px', color:'#fca5a5', fontSize:14, marginBottom:24 }}>
              {error}
            </div>
          )}

          <Section title="Basic Info">
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Listing Name</label>
                <input className="form-input" name="name" placeholder="e.g. Burmese Ruby – 3.2ct Oval" value={form.name} onChange={handle} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Gemstone Type</label>
                  <select className="form-select" name="type" value={form.type} onChange={handle}>
                    {GEM_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (USD)</label>
                  <input className="form-input" type="number" name="price" placeholder="0.00" min="0" step="0.01" value={form.price} onChange={handle} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" name="description" placeholder="Describe the gemstone's appearance, provenance, special characteristics…" value={form.description} onChange={handle} />
              </div>
            </div>
          </Section>

          <hr className="divider" />
          <Section title="The 4Cs">
            <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Weight (carats)</label>
                <input className="form-input" type="number" name="weight" placeholder="0.00" min="0" step="0.01" value={form.weight} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Color</label>
                <input className="form-input" name="color" placeholder="e.g. Pigeon Blood Red" value={form.color} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Cut</label>
                <select className="form-select" name="cut" value={form.cut} onChange={handle}>
                  {CUT_GRADES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Clarity</label>
                <select className="form-select" name="clarity" value={form.clarity} onChange={handle}>
                  {CLARITY_GRADES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </Section>

          <hr className="divider" />
          <Section title="Origin & Dimensions">
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="form-group">
                <label className="form-label">Country of Origin</label>
                <input className="form-input" name="origin" placeholder="e.g. Myanmar, Colombia, Sri Lanka" value={form.origin} onChange={handle} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
                {[['dim_l','Length mm'],['dim_w','Width mm'],['dim_d','Depth mm']].map(([n,p]) => (
                  <div key={n} className="form-group">
                    <label className="form-label">{p}</label>
                    <input className="form-input" type="number" name={n} placeholder="0.0" step="0.1" value={form[n]} onChange={handle} />
                  </div>
                ))}
              </div>
            </div>
          </Section>

          <hr className="divider" />
          <Section title="Certification">
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
                <input type="checkbox" name="cert_has" checked={form.cert_has} onChange={handle}
                  style={{ width:16, height:16, accentColor:'var(--gold)' }} />
                <span style={{ fontSize:14, color:'var(--text-secondary)' }}>This gemstone has a certification</span>
              </label>
              {form.cert_has && (
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Lab Name</label>
                    <input className="form-input" name="cert_lab" placeholder="e.g. GIA, AGL, Gübelin" value={form.cert_lab} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Report Number</label>
                    <input className="form-input" name="cert_report" placeholder="e.g. 1234567890" value={form.cert_report} onChange={handle} />
                  </div>
                </div>
              )}
            </div>
          </Section>

          <hr className="divider" />
          <Section title="Images">
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {existingImages.length > 0 && (
                <div>
                  <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:10 }}>Current images</p>
                  <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                    {existingImages.map((img, i) => (
                      <img key={i} src={img.url} alt="" style={{ width:80, height:80, borderRadius:8, objectFit:'cover', border:'1px solid var(--border)' }} />
                    ))}
                  </div>
                </div>
              )}
              <div>
                <input type="file" id="images" multiple accept="image/*" onChange={handleImages} style={{ display:'none' }} />
                <label htmlFor="images" className="btn btn-secondary" style={{ cursor:'pointer' }}>
                  📷 {existingImages.length > 0 ? 'Add more images' : 'Upload images'}
                </label>
                <span className="form-hint" style={{ marginLeft:12 }}>JPEG, PNG or WebP · Max 5MB each · Up to 10 images</span>
              </div>
              {previews.length > 0 && (
                <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
                  {previews.map((p, i) => (
                    <img key={i} src={p} alt="" style={{ width:80, height:80, borderRadius:8, objectFit:'cover', border:'1px solid var(--gold-dim)' }} />
                  ))}
                </div>
              )}
            </div>
          </Section>

          <div style={{ display:'flex', gap:12, justifyContent:'flex-end', paddingTop:8 }}>
            <button type="button" onClick={() => navigate('/seller/dashboard')} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : isEdit ? 'Update Listing' : 'Submit for Approval'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
