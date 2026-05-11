import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm(function (prev) {
      return {
        ...prev,
        [event.target.name]: event.target.value
      };
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');

    register(form)
      .then(function () {
        navigate('/dashboard');
      })
      .catch(function (requestError) {
        setError(requestError.response?.data?.message || 'Registration failed');
      })
      .finally(function () {
        setLoading(false);
      });
  }

  return (
    <div className="section-shell py-12">
      <div className="mx-auto max-w-lg glass-card card-border rounded-[2.5rem] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Register
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">Start styling smarter.</h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
          />
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>
        <p className="mt-4 text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-orange-600">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
