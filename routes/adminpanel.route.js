import express from "express";
import multer from "multer";
import db from "../db/db.js";
import { isAdminLoggedIn } from "../utils/auth.util.js";

const router=express.Router();
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/asset/problems/')
  },
  filename: function (req, file, cb) {
    cb(null,`${Date.now()}-${file.originalname}`)
  }
})
const upload = multer({ storage: storage })

// AdminPanel GET
router.get('/', isAdminLoggedIn,(req, res) => {
  res.render("adminpanel/home.ejs");
});

// Admin Login GET
router.get("/login",(req,res)=>{
  res.render("adminpanel/login.ejs",{
    formData:{
      email:"",
      password:""
    }
  });
})
// Admin Login POST 
router.post("/login",async (req,res)=>{
  const user = req.body;
  if(user.email==process.env.ADMIN_EMAIL && user.password==process.env.ADMIN_PASSWORD){
    res.cookie("admin", JSON.stringify(user), {
      httpOnly: true,
      secure: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.redirect("/adminpanel");
  }
  else{
    res.render("adminpanel/login.ejs",{
      formData:req.body,
      message:"ID or password is incorrect!"
    });
  }
})

// Admin Logout
router.get('/logout', (req, res) => {
  res.clearCookie('admin');
  res.redirect("/adminpanel/login");
});

// Create Problem GET
router.get('/create-problem',isAdminLoggedIn,async (req, res) => {
  res.render("adminpanel/create-problem.ejs");
});

// Create Problem POST
router.post('/create-problem',isAdminLoggedIn,upload.single('image'),async (req, res) => {
  const data=req.body;
  try{
    const filename = req.file;
    await db.query("insert into problems(name,colors,image) values ($1,$2,$3);",[data.name,data.colors,filename.filename]);
    res.redirect("/adminpanel/problems");
  }
  catch(error){
    res.render("message.ejs",{
      data:{
        heading:"❌ Something went wrong!",
        description:error.detail,
        button:{
          link: "/adminpanel/create-problem", 
          text: "Try Again"
        }
      }
    });
  }
});


// All Problems GET
router.get('/problems',isAdminLoggedIn,async (req, res) => {
  try{
    const respose = await db.query("SELECT id,name,colors,image FROM problems");
    res.render("adminpanel/problems.ejs",{
      data:respose.rows
    });
  }
  catch(err){
    res.render("message.ejs",{
      data:{
        heading:"❌ Cannot get problems!",
        description:err.detail,
        button:{
          link: "/adminpanel", 
          text: "Admin Panel"
        }
      }
    });
  }
});

// Create Challenges GET
router.get('/create-challenge',isAdminLoggedIn,async (req, res) => {
  try{
    const respose = await db.query("SELECT id,name,image FROM problems");
    res.render("adminpanel/create-challenge.ejs",{
      data:respose.rows
    });
  }
  catch(err){
    res.render("message.ejs",{
      data:{
        heading:"❌ Cannot fetch problems!",
        description:err.detail,
        button:{
          link: "/adminpanel", 
          text: "Admin Panel"
        }
      }
    });
  }
});

// Create Challenges POST
router.post('/create-challenge',isAdminLoggedIn,async (req, res) => {
  const data=req.body;
  try{
    await db.query("insert into challenges(name,questionId,starttime,duration) values ($1,$2,$3,$4);",[encodeURI(data.name),data.problem,data.starttime,data.duration]);
    res.redirect("/adminpanel/challenges");
  }
  catch(error){
    res.render("message.ejs",{
      data:{
        heading:"❌ Something went wrong!",
        description:error.detail,
        button:{
          link: "/adminpanel/create-challenge", 
          text: "Try Again"
        }
      }
    });
  }
});

// All Challenges GET
router.get('/challenges',isAdminLoggedIn,async (req, res) => {
  try{
    const respose = await db.query("select c.name,p.id problemId,p.name problemName,starttime,duration,p.image from challenges c inner join problems p on c.questionid=p.id;");
    res.render("adminpanel/challenges.ejs",{
      data:respose.rows
    });
  }
  catch(err){
    res.render("message.ejs",{
      data:{
        heading:"❌ Cannot get challenges!",
        description:err.detail,
        button:{
          link: "/adminpanel", 
          text: "Admin Panel"
        }
      }
    });
  }
});

// Submission GET
router.get('/submission/:cid',isAdminLoggedIn,async (req, res) => {
  const cid=encodeURI(req.params.cid);
  try{
    const respose = await db.query("select *,to_char(submission_time,'DD MON YY HH:MI:SS AM') format_submission_time from css_submission where cid=$1 order by match_percentage desc,submission_time asc",[cid]);
    res.render("adminpanel/submission.ejs",{
      data:{
        name:decodeURI(cid),
        records:respose.rows
      }
    });
  }
  catch(err){
    res.render("message.ejs",{
      data:{
        heading:"❌ Cannot get Submissions!",
        description:err.detail,
        button:{
          link: "/adminpanel", 
          text: "Admin Panel"
        }
      }
    });
  }
});

export default router;