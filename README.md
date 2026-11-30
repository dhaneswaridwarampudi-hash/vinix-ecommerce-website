
# ShopEase – Responsive E-Commerce Website

A responsive online shopping application developed as part of my VINIX Technologies Full Stack Development internship.

## Features

- Responsive shopping website
- Product catalogue
- Product category filtering
- Product search
- Price sorting
- Add and remove cart items
- Increase and decrease product quantities
- Shopping cart total calculation
- Demo checkout
- Save cart using Local Storage
- Store products and demo orders in SQLite

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- SQLite
- VS Code

## Project Structure

vinix-ecommerce-website/
- public/
  - index.html
  - style.css
  - script.js
- server.js
- package.json
- package-lock.json
- .gitignore
- README.md

## Installation and Setup

1. Install Node.js.
2. Clone the repository.
3. Open the project folder in VS Code.
4. Install dependencies:

   npm install

5. Start the application:

   node server.js

6. Open the website:

   http://localhost:3000

## Database

SQLite is used to store product information and demo orders.

The following database tables are created automatically:

- products
- orders
- order_items

## Checkout Information

This project includes a demonstration checkout. It does not process real payments.

## Internship

Developed as part of the VINIX Technologies Full Stack Development Internship.
