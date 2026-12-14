const express=require('express')
const dotenv =require('dotenv')
const {createClient} =require('@supabase/supabase-js')
const bodyparser =require('body-parser')
const cookieparser=require('cookie-parser')
const swaggerUi = require('swagger-ui-express')
const openapi = require('./openapi')
dotenv.config()
const app=express()
const port=3000
const supabase =createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY)  

app.use(bodyparser.urlencoded({extended: true}))
app.use(cookieparser());
app.get('/openapi.json', (req, res) => res.json(openapi))
app.use(['/api-docs', '/docs'], swaggerUi.serve, swaggerUi.setup(openapi))
app.use(express.json())

app.get('/', (req, res) => res.redirect('/api-docs/'))
app.post('/auth/signup',async(req,res)=>{
const {email,password} =req.body
if (!email || !password) {
    return res.status(400).json({
        error: 'Email and password are required'
    })
}
const {data,error} = await supabase.auth.signUp({
  email,
  password
})

if(error){
  console.error(error.status || 500)
  return res.status(401).json({"error": "Invalid login credentials"});
}

console.log(201)
if (req.is('application/json')) {
    User=data.user
    return res.status(201).json({ message: 'Success' ,"user":User})
}

});

app.post('/auth/login',async(req,res)=>{
    const {email,password} =req.body
    if (!email || !password) {
    return res.status(400).json({
        error: 'Email and password are required'
    })
}
    const {data,error} = await supabase.auth.signInWithPassword({
        email,
        password
    });
    
    if(error || !data?.session?.access_token){
        console.error(error || !data?.session?.access_token)
        
        return res.status(401).json({ "error": "Invalid login credentials" })
    }
    res.cookie('access_token',data.session.access_token,{httpOnly:true})
    console.log(200)
    
        
        
    res.status(200).json({"token ": data.session.access_token ,
        "refresh_token":data.session.refresh_token});
    
    

});
app.get('/public/info',(req,res)=>{
res.status(200).json({ "message": "Welcome stranger! This info is public." })

});
async function  checktoken(req,res,next){
const authHeader = req.headers.authorization
if (!authHeader?.startsWith('Bearer ')) {
     return res.status(401).json({ "error": "401 Unauthorized" });
}
const token = authHeader.split(' ')[1]
const {error} =  await supabase.auth.getUser(token)
if(error){
    return res.status(401).json({ "error": "Invalid token" })
}
next();
};
app.get('/protected/profile',checktoken,async(req,res)=>{
const token = req.headers.authorization.split(' ')[1]
const {data} =  await supabase.auth.getUser(token)
const user=data.user

res.status(200).json({user})

});
app.get('/protected/dashboard',checktoken,async(req,res)=>{
    return res.status(200).json({ "message": "Welcome to your dashboard!" })
})
app.get('/auth/logout',checktoken,async(req,res)=>{
    const token = req.headers.authorization.split(' ')[1]
    await supabase.auth.signOut(token)
    return  res.status(204).json({"message":"no content"});
})
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
