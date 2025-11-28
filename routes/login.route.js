import express from "express";
import bcrypt from "bcrypt";
import jsonwebtoken from "jsonwebtoken";
import db from "../db/db.js";

const router=express.Router();

// Login Get 
router.get("/",(req,res)=>{
  res.render("login.ejs",{
    formData:{
      email:"",
      password:""
    }
  });
})

// Login Post
router.post("/",async (req,res)=>{
  const user = req.body;
  try{
    const respose = await db.query("SELECT email,name,password FROM users WHERE email=$1;",[user.email]);
    if(respose.rows.length==1){
      const userData=respose.rows[0];
      const isPasswordMatch=await bcrypt.compare(user.password,userData.password);
      if(isPasswordMatch){
        const payLoad={
          name:userData.name,
          email:userData.email
        };
        const token=await jsonwebtoken.sign(payLoad,process.env.JWT_SECRET_KEY,{expiresIn:'7d'});
        res.cookie("user",token, {
          httpOnly: true,
          secure: true,
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return res.redirect("/challenges");
      }
      else{
        return res.render('login.ejs', {
          formData:req.body,
          message:'Wrong password!'
        });
      }
    }
    else{
      return res.render('login.ejs', {
        formData:req.body,
        message:'This email id is not registered!'
      });
    }
  }
  catch(err){
    console.log(err.message);
    res.render("login.ejs",{
      formData:req.body,
      message:"ID or password is incorrect!"
    });
  }
})

export default router;