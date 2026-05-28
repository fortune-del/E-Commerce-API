const http = require('http');
const loginData = JSON.stringify({ email: 'admin@ecommerce.com', password: 'admin123' });

const loginReq = http.request(
  {
    host: '127.0.0.1',
    port: 3000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(loginData),
    },
  },
  (loginRes) => {
    let body = '';
    loginRes.on('data', (chunk) => (body += chunk));
    loginRes.on('end', () => {
      console.log('LOGIN STATUS', loginRes.statusCode);
      console.log('LOGIN BODY', body);
      try {
        const token = JSON.parse(body).token;
        const productData = JSON.stringify({
          name: 'Test Product',
          description: 'Test',
          price: 10,
          category: 'Electronics',
          stock: 10,
          images: [{ url: 'https://example.com/img.jpg', alt: 'img' }],
        });

        const productReq = http.request(
          {
            host: '127.0.0.1',
            port: 3000,
            path: '/api/products',
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(productData),
              Authorization: `Bearer ${token}`,
            },
          },
          (productRes) => {
            let body2 = '';
            productRes.on('data', (chunk) => (body2 += chunk));
            productRes.on('end', () => {
              console.log('CREATE STATUS', productRes.statusCode);
              console.log('CREATE BODY', body2);
            });
          }
        );

        productReq.on('error', (err) => console.error('CREATE REQUEST ERROR', err));
        productReq.write(productData);
        productReq.end();
      } catch (err) {
        console.error('PARSE LOGIN ERROR', err);
      }
    });
  }
);

loginReq.on('error', (err) => console.error('LOGIN REQUEST ERROR', err));
loginReq.write(loginData);
loginReq.end();
