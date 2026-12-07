import app from "./app.js";

const port = 3000;
//const port = process.env.PORT || 3000;

console.log("Starting server on port:", port);
app.listen(port, "0.0.0.0", () => {
    console.log(`app listening on port ${port}`);
});
