import express from "express";
import cors from "cors";
import routes from "./routes";
import { env } from "./lib/env";
// import { errorHandler } from "./middlewares/error.middleware";
// import { notFoundHandler } from "./middlewares/not-found.middleware";


const app = express();
const corsOptions: cors.CorsOptions = {
    origin: true,
    credentials: true,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());

app.use("/api", routes);

//// Middlewares
// app.use(notFoundHandler);
// app.use(errorHandler);

// Routes
app.get('/', (_, res) => {
    res.json({ message: 'Visor Documental API' });
});

// Start server
app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);

    // Keep-alive: self-ping every 5 min to prevent Render free tier from sleeping
    // if (env.appUrl) {
    //     const pingUrl = `${env.appUrl}/api/health`;
    //     setInterval(() => {
    //         fetch(pingUrl).catch(() => {/* ignore errors */ });
    //     }, 5 * 60 * 1000);
    //     console.log(`Keep-alive ping enabled -> ${pingUrl}`);
    // }
});
