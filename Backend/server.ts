//Backend server for thrift happens online shop
import express, {type Express } from "express"
import mongoose from "mongoose"
import cors from "cors"
import "dotenv/config"
import ClothesItem from "./models/clothesItem";
//constants variable
const server: Express = express();
const port: Number = 3000;
const {MONGO_URI} = process.env;

//Middleware
server.use(express.urlencoded({extended: true}))
server.use(express.json())
server.use(cors())

//connect to db and start the server
if(!MONGO_URI){
    throw new Error("Mongo URI is not found in .env file");
}
mongoose.connect(MONGO_URI).then(()=> server.listen(port,()=>{
    console.log(`connected to DB\nServer is listening on port ${port}`)
}),
)
.catch((error)=> console.log(error));


//routes
//Root Route
server.get("/", (request, response)=>{
    response.send("Server is Live");
});

//GET data api route
server.get("/data", async(request, response)=>{
    try{
        const data = await ClothesItem.find();
        response.status(200).send(data);
    }catch (error){
        console.log(error);
        response.status(500).send(error);
    }
});

//POST route to add a clothing item to the DB
server.post("/data", async (request, response)=>{
    const{id, name, image, fit, category, size, color, description, price, quantity, itemQuantity} = request.body;
    const newArticle = new ClothesItem({id, name, image, fit, category, size, color, description, price, quantity, itemQuantity});
    try{
        await newArticle.save();
        response.status(201).send({message: `The new item with id ${id} has been added sucessfully`,
        });
    } catch (error) {console.log(error);
        response.status(500).send(error);
    }
});

//DELETE route to delete one clothes article by id
server.delete("/data/:id", async (request, response)=>{
    //because the param wil convert it to a string, we need to make it a number again
    const id = Number(request.params);
    try{
        await ClothesItem.findOneAndDelete({id});
        response.status(201).send({message: `Item with id ${id} has been successfully deleted`});
    }catch(error){
        console.log(error);
        response.status(500).send(error);
    }
});

//Patch route to edit one clothes article by id
server.patch("/data/:id", async (request, response)=>{
    const id = Number(request.params.id);
    const clothesArticle=request.body;
    console.log(clothesArticle);
    try{
        await ClothesItem.findOneAndUpdate({id},{...clothesArticle});
        response.status(201).send({message: `Item with id ${id} has ben sucessfully updated`});
    }catch(error){
        console.log(error);
        response.status(500).send(error);
    }
});