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
  baseURL: "https://mern-ai-assistant-hyhw.onrender.com/api",
});

export default api;
