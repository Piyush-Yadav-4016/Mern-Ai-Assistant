// import React from 'react';
  
//   const Client = () =>  {
// 	return (
// 	  <div>
// 	  </div>
// 	);
//   }
  
//   export default Client;
  import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export default api;
