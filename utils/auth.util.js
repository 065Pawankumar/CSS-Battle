import jsonwebtoken from "jsonwebtoken";

async function isLoggedIn(req,res,next) {
    const token=req.cookies.user;
    if (!token) {
        return res.redirect('/login');
    }
    try {
        const decoded=await jsonwebtoken.verify(token,process.env.JWT_SECRET_KEY);
        req.user = decoded;
        next();
    }
    catch (err) {
        console.error('Invalid Token:', err.message);
        res.redirect('/login');
    }
}
function isAdminLoggedIn(req, res, next) {
  if (req.cookies.admin) {
    const admin=JSON.parse(req.cookies.admin);
    if(admin.email==process.env.ADMIN_EMAIL && admin.password==process.env.ADMIN_PASSWORD)
      next()
    else
      res.redirect("/adminpanel");
  }
  else
    res.render("adminpanel/login.ejs");
}
export {isLoggedIn,isAdminLoggedIn};