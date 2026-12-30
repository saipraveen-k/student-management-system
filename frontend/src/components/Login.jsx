import React, { useState } from 'react';
import { signIn } from '../api';

const Login = ({ onSignedIn }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(username, password);
      onSignedIn();
    } catch (err) {
      setError(err.response?.data?.message || "Can't reach the server. Check that it's running.");
      setBusy(false);
    }
  };

  return (
    <main className="container d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
      <form className="card p-4 w-100" style={{ maxWidth: 400 }} onSubmit={submit}>
        <h1 className="h4 mb-4">Student Management System</h1>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <label className="form-label" htmlFor="username">Username</label>
        <input
          id="username"
          className="form-control mb-3"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          autoFocus
        />
        <label className="form-label" htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          className="form-control mb-4"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
};

export default Login;
