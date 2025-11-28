import express from "express";
import db from "../db/db.js";
import { isLoggedIn } from "../utils/auth.util.js";

const router=express.Router();

// Get ALL Challenges
router.get("/",isLoggedIn,async (req,res)=>{
  try{
    const respose = await db.query("select to_char(starttime,'DD MON YY HH:MI:SS AM') starttimeformat,challenges.name,problems.image,questionid,starttime,duration,(starttime + duration * interval '1 minute') endtime from challenges inner join problems on problems.id=challenges.questionId WHERE starttime + duration * interval '1 minute' > NOW();");
    res.render("challenges.ejs",{
      data:respose.rows
    });
  }
  catch(err){
    res.render("challenges.ejs",{
      data:[]
    });
  }
})
export default router;