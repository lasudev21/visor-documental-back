# API Documentation - Auth Endpoints

## Login

### Endpoint
```
POST /api/auth/login
```

### Request Body
```json
{
  "username": "superadministrador",
  "password": "Admin2026!"
}
```

### Response Success (200)
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "user": {
      "id": 1,
      "nombres": "Super",
      "apellidos": "Administrador",
      "username": "superadministrador",
      "email": "admin@sistema.com",
      "telefono1": null,
      "estado": true,
      "empresas": [
        {
          "id": 1,
          "nombre": "INCAUCA",
          "estado": true,
          "rol": {
            "id": 1,
            "nombre": "Administrador"
          }
        },
        {
          "id": 2,
          "nombre": "PROVIDENCIA",
          "estado": true,
          "rol": {
            "id": 1,
            "nombre": "Administrador"
          }
        }
      ]
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Response Error (400) - Campos faltantes
```json
{
  "success": false,
  "message": "Username y password son requeridos"
}
```

### Response Error (401) - Credenciales inválidas
```json
{
  "success": false,
  "message": "Credenciales inválidas"
}
```

### Response Error (401) - Usuario inactivo
```json
{
  "success": false,
  "message": "Usuario inactivo"
}
```

### Response Error (500) - Error del servidor
```json
{
  "success": false,
  "message": "Error interno del servidor"
}
```

## Ejemplo con cURL

```bash
curl -X POST http://localhost:3009/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadministrador",
    "password": "Admin2026!"
  }'
```

## Ejemplo con JavaScript (fetch)

```javascript
const login = async () => {
  try {
    const response = await fetch('http://localhost:3009/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'superadministrador',
        password: 'Admin2026!'
      })
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('Login exitoso!');
      console.log('Token:', data.data.token);
      console.log('Usuario:', data.data.user);
      
      // Guardar token para futuras peticiones
      localStorage.setItem('token', data.data.token);
    } else {
      console.error('Error:', data.message);
    }
  } catch (error) {
    console.error('Error en la petición:', error);
  }
};

login();
```

## Uso del Token

Para endpoints protegidos, incluye el token en el header:

```javascript
fetch('http://localhost:3009/api/protected-endpoint', {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  }
});
```

## Notas

- El token JWT tiene una duración de 24 horas
- La contraseña se valida usando bcrypt
- El usuario debe estar activo (estado = true) para poder iniciar sesión
- Se incluyen todas las empresas asociadas al usuario con sus respectivos roles
