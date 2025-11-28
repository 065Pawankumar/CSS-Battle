import express from 'express';
import db from "../db/db.js";
import { isLoggedIn } from "../utils/auth.util.js";


const router=express.Router();

router.get("/:cid",isLoggedIn,async (req,res)=>{
  const challengeId=encodeURI(req.params.cid);
  const currDate=new Date();
  try{
    const respose = await db.query("select challenges.name name,problems.id id,problems.image image,problems.colors,starttime,duration,(starttime + duration * interval '1 minute') endtime from challenges inner join problems on challenges.questionid = problems.id WHERE challenges.name=$1;",[challengeId]);
    if(respose.rows.length==1){
      const challenge=respose.rows[0];
      if(challenge.starttime<= currDate && currDate <= challenge.endtime){
        const data={
          problemId:challenge.id,
          name:challenge.name,
          endTime:challenge.endtime,
          image:challenge.image,
          colors:challenge.colors.split(',')
        }
        res.render("play.ejs",{data});
      }
      else{//if not live
        res.render("message.ejs",{
          data:{
            heading:"❌ Challenge is not live now!",
            description:"The challenge you're trying to access hasn't started yet or completed. Keep an eye on this space and sharpen your CSS skills in the meantime. Get ready to join the battle once it goes live!"
          }
        });
      }
    }
    else//if challege not found
      res.render("message.ejs",{
        data:{
          heading:"❌ Challenge not found!!",
          description:"The challenge ID you entered does not exist. Please check the challenge ID or explore other challenges."
        }
      });
  }
  catch(err){//if something went wrong
    res.render("message.ejs",{
      data:{
        heading:"❌ Challenge not found!",
        description:"The challenge ID you entered does not exist. Please check the challenge ID or explore other challenges."
      }
    });
  }
})

router.post("/:cid",isLoggedIn,async (req,res)=>{
  const cid=encodeURI(req.params.cid);
  const user=req.user;
  try{
    const timeLeft=await db.query("select (starttime+(duration * interval '1 minute') + interval '2 minute')>=NOW() possible from challenges where name=$1;",[cid]);
    if(timeLeft.rows[0].possible){
      try{
        await db.query("insert into css_submission(cid,user_email,user_name,match_percentage,code) values($1,$2,$3,$4,$5) RETURNING id;",[cid,user.email,user.name,req.body.match,req.body.code]);
        res.sendStatus(201);
      }
      catch(err){
        res.sendStatus(400);
      }
    }
    else
      res.redirect(req.get('Referer'));
  } 
  catch(err){
    console.log(err);
  }
})
export default router;