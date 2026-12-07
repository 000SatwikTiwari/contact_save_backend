let db;
let table;

const { MongoClient } = require("mongodb");
require("dotenv").config();
console.log("Mongo URI exists:", !!process.env.MONGODB_URI);
const client = new MongoClient(process.env.MONGODB_URI);


//express: 
const express = require("express");
const app = express();
const cors = require("cors");

app.use(cors());
app.use(express.json());

//routes
app.get("/fetchall", async(req, res)=>{
    try{
        const all=await table.find({ name: { $type: "string" }}).sort({name:1}).toArray();

        res.status(200).json(all);
    }
    catch(e){
 console.log(e);

        res.status(500).json({
            message: "Internal Server Error"
        });
    }
})

app.post("/save", async (req, res) => {

    try {
        const detail = req.body;

        let name = detail.name;
        let contact = detail.con;

        let checkname = await table.findOne({ name: name });
        if (checkname) {
            return res.status(400).json({
                message: "Already exist"
            })
        }

        let t = Number(contact);
        let c = 0;

        while (t > 0) {
            c++;
            t = Math.floor(t / 10);
        }

        if (c !== 10) {
            return res.status(400).json({
                message: "Entered phone number is invalid"
            });
        }

        else if (!name || name.trim() === "") {
            return res.status(400).json({
                message: "Please Enter name"
            });
        }

        await table.insertOne({
            name: name.trim(),
            con: contact

        })

        res.status(200).json({
            message: "Contact saved!"
        });


    }
    catch (e) {
        console.log(e);

        res.status(500).json({
            message: "Internal Server Error"
        });

    }

})

app.get("/show/:name", async(req, res)=>{
    try{
        let name= req.params.name;

        let result= await table.findOne({name:name});

        if(!result){
            return res.status(400).json({
                message:"Not found"
            });
        }
        res.status(200).json(result);

    }
    catch(e){
        console.log(e);
         res.status(500).json({
            message: "Internal Server Error"
        });

    }
})


app.put("/update/:oldname/:newname/:newcontact", async(req, res)=>{
    try{
       let oldname=req.params.oldname;
       let newname=req.params.newname;
       let phn=req.params.newcontact;

       let result= await table.updateOne({name:oldname},{$set : {name:newname, con:phn}})
       if(result.matchedCount===0){
        return res.status(400).json({
            message:"No user found"
        })
       }
        res.status(200).json({
            message: "User updated successfully",

        });

    }
    catch(e){
        console.log(e);
         res.status(500).json({
            message: "Internal Server Error"
        });
    }
})


app.delete("/delete/:name", async(req, res)=>{
    try{
       let name= req.params.name;
       let result=await table.deleteOne({
        name:name
       })

        if(result.deletedCount===0){
        return res.status(400).json({
            message:"No user found"
        })
       }

        res.status(200).json({
            message: "User deleted successfully",

        });

    }
    catch(e){
      console.log(e);
         res.status(500).json({
            message: "Internal Server Error"
        });  
    }
})

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

//////////////////////////////////server

async function startServer() {
    try{
      await client.connect();
      console.log("MongoDB connected");
      db = client.db("DB1");
      table = db.collection("DB1_table1");
      

       // Start server AFTER DB connection
      const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});




    }
    catch (e) {
        console.log("Connection Error:", e);
    }
}
startServer();


//////////////////////////////////server
