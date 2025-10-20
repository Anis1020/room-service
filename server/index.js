const express = require("express");
const app = express();
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const {
  MongoClient,
  ServerApiVersion,
  ObjectId,
  Timestamp,
} = require("mongodb");
const jwt = require("jsonwebtoken");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const port = process.env.PORT || 8000;

// middleware
const corsOptions = {
  origin: ["http://localhost:5173", "https://soft-flan-04c71b.netlify.app"],
  credentials: true,
  optionSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(cookieParser());

// Verify Token Middleware
const verifyToken = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).send({ message: "unauthorized access" });
  }
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
    if (err) {
      console.log(err);
      return res.status(401).send({ message: "unauthorized access" });
    }
    req.user = decoded;
    next();
  });
};

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.5463c.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    const db = client.db("MyRooms");
    const roomsCollection = db.collection("rooms");
    const usersCollection = db.collection("users");
    const bookingsCollection = db.collection("bookings");

    //verify Admin middleware
    const verifyAdmin = async (req, res, next) => {
      const email = req.user.email;
      const user = await usersCollection.findOne({ email });
      if (!user || user?.role !== "admin") {
        return res.status(403).send({ message: "Forbidden access" });
      }
      next();
    };
    //verify Host middleware
    const verifyHost = async (req, res, next) => {
      const email = req.user.email;
      const user = await usersCollection.findOne({ email });
      if (!user || user?.role !== "host") {
        return res.status(403).send({ message: "Forbidden access" });
      }
      next();
    };
    // auth related api
    app.post("/jwt", async (req, res) => {
      const user = req.body;
      const token = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: "365d",
      });
      res
        .cookie("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        })
        .send({ success: true });
    });
    // Logout
    app.get("/logout", async (req, res) => {
      try {
        res
          .clearCookie("token", {
            maxAge: 0,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
          })
          .send({ success: true });
      } catch (err) {
        res.status(500).send(err);
      }
    });
    //save user to db
    app.put("/user", async (req, res) => {
      const user = req.body;
      const query = { email: user?.email };

      const isExisting = await usersCollection.findOne(query);
      if (isExisting) {
        if (user.status === "requested") {
          const result = await usersCollection.updateOne(query, {
            $set: { status: user.status },
          });
          return res.send(result);
        }
        return res.send({ message: "User already exists" });
      }
      const options = { upsert: true };
      const updateDoc = { $set: { ...user, timestamp: Date.now() } };
      const result = await usersCollection.updateOne(query, updateDoc, options);
      res.send(result);
    });
    //get user by email
    app.get("/user/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email };
      const result = await usersCollection.findOne(query);
      res.send(result);
    });
    //update user role
    app.patch("/user/update/:email", async (req, res) => {
      const email = req.params.email;
      const user = req.body;
      const query = { email };
      const updatedDoc = {
        $set: {
          ...user,
          timestamp: Date.now(),
        },
      };
      const result = await usersCollection.updateOne(query, updatedDoc);
      res.send(result);
    });
    //get all users
    app.get("/users", verifyToken, verifyAdmin, async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });
    //delete user by id
    app.delete("/user/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.deleteOne(query);
      res.send(result);
    });
    //get all room for specific user
    app.get("/my-listing/:email", verifyToken, verifyHost, async (req, res) => {
      const email = req.params.email;

      const query = { "host.email": email };
      const result = await roomsCollection.find(query).toArray();
      res.send(result);
    });
    // get all room from db
    app.get("/rooms", async (req, res) => {
      const category = req.query.category;
      let query = {};
      if (category && category !== "null") {
        query = { category };
      }
      const result = await roomsCollection.find(query).toArray();
      res.send(result);
    });
    //get single room by id
    app.get("/room/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await roomsCollection.findOne(query);
      res.send(result);
    });
    // add room to db
    app.post("/room", verifyToken, verifyHost, async (req, res) => {
      const room = req.body;
      const result = await roomsCollection.insertOne(room);
      res.send(result);
    });
    //delete room by id
    app.delete("/myRooms/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await roomsCollection.deleteOne(query);
      res.send(result);
    });
    //update room
    app.patch("/room/:id", async (req, res) => {
      const { id } = req.params;
      const room = req.body;
      const query = { _id: new ObjectId(id) };
      const update = { $set: room };
      const result = await roomsCollection.updateOne(query, update);
      res.send(result);
    });
    //update room status
    app.patch("/room/status/:id", async (req, res) => {
      const id = req.params.id;
      const status = req.body.status;
      const query = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: {
          booked: status,
        },
      };
      const updatedRoom = await roomsCollection.updateOne(query, updateDoc);
      res.send(updatedRoom);
    });
    //cancel room booking status
    app.delete("/booking/status/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const deleteBooking = await bookingsCollection.deleteOne(query);
      res.send(deleteBooking);
    });
    //save a booking
    app.post("/booking", async (req, res) => {
      const bookingData = req.body;
      const result = await bookingsCollection.insertOne(bookingData);

      //check room availability status
      const roomId = bookingData.roomId;
      const query = { _id: new ObjectId(roomId) };
      const updateDoc = {
        $set: {
          booked: true,
        },
      };
      const updatedRoom = await roomsCollection.updateOne(query, updateDoc);

      res.send({ result, updatedRoom });
    });
    //get booking for a guest
    app.get("/bookings", async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) {
        query = { "guest.email": email };
      }
      const result = await bookingsCollection.find(query).toArray();
      res.send(result);
    });
    //get booking for a host
    app.get("/manage-bookings", async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) {
        query = { "host.email": email };
      }
      const result = await bookingsCollection.find(query).toArray();
      res.send(result);
    });
    //admin statistics
    app.get("/admin-stat", async (req, res) => {
      const bookingDetails = await bookingsCollection
        .find(
          {},
          {
            projection: {
              date: 1,
              price: 1,
            },
          }
        )
        .toArray();
      const totalUsers = await roomsCollection.countDocuments();
      const totalRooms = await roomsCollection.countDocuments();
      const totalSales = bookingDetails.reduce(
        (sum, booking) => sum + booking.price,
        0
      );
      const chartData = bookingDetails.map((booking) => {
        const day = new Date(booking.date).getDate();
        const month = new Date(booking.date).getMonth() + 1;
        const data = [`${day}/${month}`, booking?.price];
        return data;
      });
      chartData.unshift(["Day", "Sales"]);
      // chartData.splice(0, 0, ["Day", "Sales"]);

      res.send({
        totalUsers,
        totalRooms,
        totalBookings: bookingDetails.length,
        totalSales,
        chartData,
      });
    });
    //host statistics
    app.get("/host-stat", verifyToken, async (req, res) => {
      const { email } = req.user;
      const bookingDetails = await bookingsCollection
        .find(
          { "host.email": email },
          {
            projection: {
              date: 1,
              price: 1,
            },
          }
        )
        .toArray();

      const totalRooms = await roomsCollection.countDocuments({
        "host.email": email,
      });
      const totalSales = bookingDetails.reduce(
        (sum, booking) => sum + booking.price,
        0
      );
      const { timestamp } = await usersCollection.findOne(
        { email },
        { projection: { timestamp: 1 } }
      );
      const chartData = bookingDetails.map((booking) => {
        const day = new Date(booking.date).getDate();
        const month = new Date(booking.date).getMonth() + 1;
        const data = [`${day}/${month}`, booking?.price];
        return data;
      });
      chartData.unshift(["Day", "Sales"]);
      // chartData.splice(0, 0, ["Day", "Sales"]);
      res.send({
        hostSince: timestamp,
        totalRooms,
        totalBookings: bookingDetails.length,
        totalSales,
        chartData,
      });
    });
    //guest statistics
    app.get("/guest-stat", verifyToken, async (req, res) => {
      const { email } = req.user;
      const bookingDetails = await bookingsCollection
        .find(
          { "guest.email": email },
          {
            projection: {
              date: 1,
              price: 1,
            },
          }
        )
        .toArray();

      const totalSpan = bookingDetails.reduce(
        (sum, booking) => sum + booking.price,
        0
      );
      const { timestamp } = await usersCollection.findOne(
        { email },
        { projection: { timestamp: 1 } }
      );
      const chartData = bookingDetails.map((booking) => {
        const day = new Date(booking.date).getDate();
        const month = new Date(booking.date).getMonth() + 1;
        const data = [`${day}/${month}`, booking?.price];
        return data;
      });
      chartData.unshift(["Day", "Sales"]);
      // chartData.splice(0, 0, ["Day", "Sales"]);
      res.send({
        guestSince: timestamp,
        totalBookings: bookingDetails.length,
        totalSpan,
        chartData,
      });
    });
    //Create payment intent
    app.post("/create-payment-intent", verifyToken, async (req, res) => {
      const price = req.body.price;
      const priceInCent = parseFloat(price) * 100;
      if (!price || priceInCent < 1) return;

      //generate clientSecret
      const { client_secret } = await stripe.paymentIntents.create({
        amount: priceInCent,
        currency: "usd",

        automatic_payment_methods: {
          enabled: true,
        },
      });

      //send client secret
      res.send({ clientSecret: client_secret });
    });
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello from StayVista Server..");
});

app.listen(port, () => {
  console.log(`StayVista is running on port ${port}`);
});
