import React, { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { DynamoDBService } from './integrations/aws/dynamodb'
import { Product, CartItem, WishlistItem } from './integrations/aws/dynamodb'
import Header from './components/Header'
import ProductGrid from './components/ProductGrid'
import Cart from './components/Cart'
import Wishlist from './components/Wishlist'

// Initialize database service
const db = new DynamoDBService()

// Mock user ID for demonstration
const MOCK_USER_ID = 'user_123'

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showWishlist, setShowWishlist] = useState(false)

  // Load initial data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [productsData, cartData, wishlistData] = await Promise.all([
        db.getProducts(),
        db.getCartItems(MOCK_USER_ID),
        db.getWishlistItems(MOCK_USER_ID)
      ])
      
      setProducts(productsData)
      setCartItems(cartData)
      setWishlistItems(wishlistData)
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const addToCart = async (productId: number, size?: string, color?: string) => {
    try {
      const newCartItem = await db.addToCart({
        user_id: MOCK_USER_ID,
        product_id: productId,
        quantity: 1,
        size,
        color
      })
      
      // Refresh cart items
      const updatedCartItems = await db.getCartItems(MOCK_USER_ID)
      setCartItems(updatedCartItems)
      
      // Show success feedback
      console.log('Added to cart:', newCartItem)
    } catch (error) {
      console.error('Error adding to cart:', error)
    }
  }

  const removeFromCart = async (cartItemId: number) => {
    try {
      await db.removeFromCart(cartItemId)
      
      // Refresh cart items
      const updatedCartItems = await db.getCartItems(MOCK_USER_ID)
      setCartItems(updatedCartItems)
    } catch (error) {
      console.error('Error removing from cart:', error)
    }
  }

  const addToWishlist = async (productId: number) => {
    try {
      const newWishlistItem = await db.addToWishlist({
        user_id: MOCK_USER_ID,
        product_id: productId
      })
      
      // Refresh wishlist items
      const updatedWishlistItems = await db.getWishlistItems(MOCK_USER_ID)
      setWishlistItems(updatedWishlistItems)
      
      // Show success feedback
      console.log('Added to wishlist:', newWishlistItem)
    } catch (error) {
      console.error('Error adding to wishlist:', error)
    }
  }

  const removeFromWishlist = async (wishlistItemId: number) => {
    try {
      await db.removeFromWishlist(wishlistItemId)
      
      // Refresh wishlist items
      const updatedWishlistItems = await db.getWishlistItems(MOCK_USER_ID)
      setWishlistItems(updatedWishlistItems)
    } catch (error) {
      console.error('Error removing from wishlist:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        cartItemsCount={cartItems.length}
        wishlistItemsCount={wishlistItems.length}
        onCartClick={() => setShowCart(true)}
        onWishlistClick={() => setShowWishlist(true)}
      />
      
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route 
            path="/" 
            element={
              <ProductGrid 
                products={products}
                onAddToCart={addToCart}
                onAddToWishlist={addToWishlist}
                wishlistItems={wishlistItems}
              />
            } 
          />
        </Routes>
      </main>

      {/* Cart Sidebar */}
      {showCart && (
        <Cart
          cartItems={cartItems}
          products={products}
          onClose={() => setShowCart(false)}
          onRemoveItem={removeFromCart}
        />
      )}

      {/* Wishlist Sidebar */}
      {showWishlist && (
        <Wishlist
          wishlistItems={wishlistItems}
          products={products}
          onClose={() => setShowWishlist(false)}
          onRemoveItem={removeFromWishlist}
          onAddToCart={addToCart}
        />
      )}
    </div>
  )
}

export default App
