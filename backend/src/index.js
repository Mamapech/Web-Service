import app from "./app.js"

const port = Number(process.env.PORT) || 3000

app.listen(port, () => {
    console.log(`server running on http://localhost:${port}`)
    console.log(`swagger: http://localhost:${port}/api-docs`)
})
