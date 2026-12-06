import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const FILE_PATH = path.join(__dirname, "users.json");

app.use(express.json());

// Read users from the JSON file
const readUsers = () => {
    if (!fs.existsSync(FILE_PATH)) {
        return [];
    }

    const data = fs.readFileSync(FILE_PATH, "utf8");
    return data.trim() ? JSON.parse(data) : [];
};

// Save users to the JSON file
const writeUsers = (users) => {
    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(users, null, 2),
        "utf8"
    );
};

// Add a new user
app.post("/user", (req, res) => {
    try {
        const { name, age, email } = req.body;

        if (!name || age === undefined ||!email) {
            return res.status(400).json({
                message: "Name, age and email are required."
            });
        }
        const users = readUsers();

        for (const user of users) {
            if (
                user.email.toLowerCase() ===
                String(email).toLowerCase()
            ) {
                return res.status(409).json({
                    message: "Email already exists."
                });
            }
        }
        let newId = 1;

        for (const user of users) {
            if (user.id >= newId) {
                newId = user.id + 1;
            }
        }
        const newUser = {
            id: newId,
            name,
            age,
            email
        };

        users.push(newUser);

        writeUsers(users);

        return res.status(201).json({
            message: "User added successfully.",
            user: newUser
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});

app.patch("/user/:id", (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, age, email } = req.body;

        const users = readUsers();

       const foundUser = users.find((user) => user.id === id);

        if (!foundUser) {
           return res.status(404).json({massage:"User not found."})
        }

       if (name !== undefined) { foundUser.name = name; }
       if (age !== undefined)  { foundUser.age = age; }

        if (email !== undefined) {
            for (const user of users) {
                if (
                    user.id !== id &&
                    user.email.toLowerCase() === String(email).toLowerCase()
                ) {
                    return res.status(409).json({
                        message: "Email already exists."
                    });
                }
            }

            foundUser.email = email;
        }

        writeUsers(users);

        return res.status(200).json({
            message: "User updated successfully.",
            user: foundUser
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});

app.delete("/user/:id", (req, res) => {
    try {
        const id = Number(req.params.id ?? req.body.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: "A valid user ID is required."
            });
        }

        const users = readUsers();

        const userIndex = users.findIndex(user => user.id === id);

        if (userIndex === -1) {
            return res.status(404).json({
                message: "User not found."
            });
        }

        const deletedUser = users[userIndex];

        users.splice(userIndex, 1);

        writeUsers(users);

        return res.status(200).json({
            message: "User deleted successfully.",
            user: deletedUser
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
});
app.get("/user/getByName", (req, res) => {
    try {
        const { name } = req.query;
        const users = readUsers();

        const foundUser = users.find(
            (user) => user.name.toLowerCase() === String(name).toLowerCase()
        );

        if (!foundUser) {
            return res.status(404).json({ message: "User name not found." });
        }

        return res.status(200).json(foundUser);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error." });
    }
});

app.get("/user", (req, res) => {
    try {
        return res.status(200).json(readUsers());
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error." });
    }
});
app.get("/user/:id", (req, res) => {
    try {
        const id = Number(req.params.id);
        const users = readUsers();

        const foundUser = users.find((user) => user.id === id);

        if (!foundUser) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.status(200).json(foundUser);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error." });
    }
});
app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});