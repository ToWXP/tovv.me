import Masthead from './components/Masthead.jsx'
import NewsBar from './components/NewsBar.jsx'
import Products from './components/Products.jsx'
import Explorer from './components/Explorer.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <div className="page">
      <Masthead />
      <main>
        <Products />
        <NewsBar />
        <Explorer />
      </main>
      <Footer />
    </div>
  )
}
