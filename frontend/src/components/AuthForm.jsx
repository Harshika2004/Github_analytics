// import React, { useState } from 'react';
// import { useMutation } from '@apollo/client';
// import { LOGIN, SIGNUP } from '../graphql/auth';

// export default function AuthForm({ mode = 'login', onSuccess }) {
//   const [form, setForm] = useState({ name: '', email: '', password: '' });
//   const [error, setError] = useState('');

//   const [login] = useMutation(LOGIN);
//   const [signup] = useMutation(SIGNUP);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');

//     try {
//       let res;
//       if (mode === 'login') {
//         res = await login({ variables: { email: form.email, password: form.password } });
//         const { token, user } = res.data.login;
//         localStorage.setItem('token', token);
//         onSuccess?.(user);
//       } else {
//         res = await signup({ variables: form });
//         const { token, user } = res.data.signup;
//         localStorage.setItem('token', token);
//         onSuccess?.(user);
//       }
//     } catch (err) {
//       setError(err.message);
//     }
//   };

//   return (
//     <div className="card max-w-md mx-auto">
//       <h2 className="text-2xl font-bold text-white mb-4">
//         {mode === 'login' ? 'Login' : 'Sign up'}
//       </h2>

//       <form className="space-y-4" onSubmit={handleSubmit}>
//         {mode === 'signup' && (
//           <input
//             type="text"
//             placeholder="Name"
//             className="input"
//             value={form.name}
//             onChange={(e) => setForm({ ...form, name: e.target.value })}
//           />
//         )}

//         <input
//           type="email"
//           placeholder="Email"
//           className="input"
//           value={form.email}
//           onChange={(e) => setForm({ ...form, email: e.target.value })}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           className="input"
//           value={form.password}
//           onChange={(e) => setForm({ ...form, password: e.target.value })}
//         />

//         {error && <p className="text-red-400 text-sm">{error}</p>}

//         <button type="submit" className="btn-primary w-full">
//           {mode === 'login' ? 'Login' : 'Create account'}
//         </button>
//       </form>
//     </div>
//   );
// }
// src/components/AuthForm.jsx

import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { LOGIN, SIGNUP } from '../graphql/auth';

export default function AuthForm({
  mode = 'login',          // 'login' ya 'signup'
  onSuccess,               // user object milega
  onClose                  // modal close karne ke liye (optional)
}) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const [login] = useMutation(LOGIN);
  const [signup] = useMutation(SIGNUP);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    console.log('SUBMIT CLICKED, MODE =', mode, form);
    setError('');

    try {
      let data;

      if (mode === 'login') {
        const res = await login({
          variables: { email: form.email, password: form.password }
        });
        data = res.data.login;
      } else {
        const res = await signup({
          variables: {
            name: form.name,
            email: form.email,
            password: form.password
          }
        });
        data = res.data.signup;
      }

      const { token, user } = data;

      // Token + user store karo
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Parent ko batao login ho gaya
      onSuccess?.(user);

      // Form reset + close
      setForm({ name: '', email: '', password: '' });
      onClose?.();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="card max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Login' : 'Sign up'}
          </h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-white text-xl"
            >
              ✕
            </button>
          )}
        </div>

        {/* Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <input
              name="name"
              type="text"
              placeholder="Name"
              className="input"
              value={form.name}
              onChange={handleChange}
              required
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="input"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            className="input"
            value={form.password}
            onChange={handleChange}
            required
          />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button type="submit" className="btn-primary w-full">
            {mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>

        {/* Switch text */}
        <p className="mt-4 text-sm text-gray-400 text-center">
          {mode === 'login' ? (
            <>
              New here?{' '}
              <span className="text-purple-400">
                Use signup mode from parent button
              </span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span className="text-purple-400">
                Use login mode from parent button
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
