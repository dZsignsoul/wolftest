import React from 'react'
import { ShoppingCart, Heart, Search, Menu } from 'lucide-react'

interface HeaderProps {
  cartItemsCount: number
  wishlistItemsCount: number
  onCartClick: () => void
  onWishlistClick: () => void
}

const Header: React.FC<HeaderProps> = ({
  cartItemsCount,
  wishlistItemsCount,
  onCartClick,
  onWishlistClick
}) => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <button className="lg:hidden">
              <Menu className="h-6 w-6 text-gray-600" />
            </button>
            <h1 className="golf-logo text-2xl font-black">
              GOLF WANG
            </h1>
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            <a href="#" className="text-gray-700 hover:text-golf-green transition-colors font-medium">
              Shop
            </a>
            <a href="#" className="text-gray-700 hover:text-golf-green transition-colors font-medium">
              New Arrivals
            </a>
            <a href="#" className="text-gray-700 hover:text-golf-green transition-colors font-medium">
              Clothing
            </a>
            <a href="#" className="text-gray-700 hover:text-golf-green transition-colors font-medium">
              Accessories
            </a>
            <a href="#" className="text-gray-700 hover:text-golf-green transition-colors font-medium">
              Music
            </a>
          </nav>

          {/* Search and Actions */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <button className="hidden md:flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              <Search className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-500">Search</span>
            </button>

            {/* Mobile Search */}
            <button className="md:hidden">
              <Search className="h-6 w-6 text-gray-600" />
            </button>

            {/* Wishlist */}
            <button
              onClick={onWishlistClick}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Heart className="h-6 w-6 text-gray-600" />
              {wishlistItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-golf-pink text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {wishlistItemsCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={onCartClick}
              className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ShoppingCart className="h-6 w-6 text-gray-600" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-golf-green text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
