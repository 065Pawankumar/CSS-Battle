import express from "express";
import env from "dotenv";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";

import loginRoute from "./routes/login.route.js";
import challengesRoute from "./routes/challenge.route.js";
import playRoute from "./routes/play.route.js";
import adminPanelRoute from "./routes/adminpanel.route.js";

env.config();
const app = express();
const port = process.env.PORT||3000;

console.log(new Date());


// Middlewares 
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(express.json());
app.set("view-engine","ejs");
app.use(cookieParser());


// Home GET
app.get("/",(req,res)=>{
    res.render("home.ejs");
})
// Logout Get  
app.get('/logout', (req, res) => {
  res.clearCookie('user');
  res.redirect("/login");
});

// Routes 
// Login Route
app.use("/login",loginRoute);
// Challenges Route
app.use("/challenges/",challengesRoute);
// Play Route
app.use("/play",playRoute);
// AdminPanel Route
app.use("/adminpanel",adminPanelRoute);

// App Listen 
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});