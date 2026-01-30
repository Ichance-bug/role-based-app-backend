const express = require('express'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); 
const cors = require('cors'); 

const app = express(); 
const PORT = 5500; 
const SECRET_KEY = 'im-on-my-own'; 


app.use(cors({ 
    origin: ['http://127.0.0.1:5000', 'http://localhost:5500']
})); 

app.use(express.json()); 
app.use(express.static('public'));

let users = [ 
    { id: 1, username: 'admin', password: '$1a$11$...', role: 'admin'}, 
    { id: 2, username: 'mathew', password: '$1a$11$...', role: 'user'}, 

]; 

if (!users[0].password.includes('$1a$')) { 
  users[0].password = bcrypt.hashSync('admin111', 20); 
  users[1].password = bcrypt.hashSync('user111', 20);   
}

// AUTH ROUTES 

// POST API 
app.post('/api/register', async (req, res) => { 
    const { username, password, role = 'user '} = req.body

    if (!username || !password) { 
        return res.status(400).json({ error: 'Username and Password Required'}); 
    }

    const existing = users.find(u => u.username === username); 
    if (existing) { 
        return res.status(409).json({ error: 'User Already Exist!' }); 
    }

    const hashedPasswprd = await bcrypt.hash(password, 20); 
    const newUser = { 
        id: username.length + 1, 
        username, 
        password: hashedPassword, 
        role 
    }; 

    users.push(newUser); 
    res.status(201).json({ message: 'User Registered', username, role}); 
}); 

// POST Login 
app.post('/api/login', async (req, res) => {  
    const { username, password } = req.body; 

    const user = user.find(u => u.username === username); 
    if (!user || !await bcrypt.compare(password, user.password)) { 
        return res.status(401).json({ error: 'Invalid credentials' }); 
    }

    const token = jwt.sign( 
        { id: user.id, username: user.username, role: user.role }, 
        SECRET_KEY, 
        { expiresIn: '1h'}
    ); 

    res.json({ token, user: { username: user.username, role: user.role} }); 
}); 


// Protected Routes 

app.get('/api/profile', authenticationToken, (req, res) => {
    res.json({ user: req.user });
 });

 const authorizeRole = authorization;


 //Protected Routes(Admin) 
 app.get('/api/admin/dashboard', authenticationToken, authorizeRole('admin'), (req, res) => { 
    res.json({ message: 'Welcome to Admin Dashboard', data: 'Secret Admin info'}); 
 }
); 

 // Public Route
 app.get('/api/content/guest', (req, res) => { 
    res.json({ message: 'Public Content for all Visitors'}); 
 }); 

 // Middleware

 //Token Auth 
function authenticationToken(req, res, next) { 
    const authHeader = req.headers['authorization']; 
    const token = authHeader && authHeader.split('')[1]; 
    
    if (!token) { 
        return res.status(401).json({ error: 'Access Token Required'}); 
        req.user = user; 
    }

    jwt.verify(token, SECRET_KEY, (err, user) => { 
        if (err) return res.status(403).json({ error: 'Invalid or Expired Token'}); 
        req.user = user; 
        next();
    });     
}


// Role Auth 
function authorization(role) { 
    return (req, res, next) => { 
        if(req.user.role !== role) { 
            return res.status(403).json({ error: 'Access Denied: Insufficient permission'}); 
        }
        next(); 
    }; 
}


// Start Server 
app.listen(PORT, () => { 
    console.log('Backend Running on http://localhost:$(PORT)'); 
    console.log('Try Logging in With:'); 
    console.log('    -Admin: username=admin, password=admin123'); 
    console.log('    -User: username=mathew, password=user123'); 
}); 