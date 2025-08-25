import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { motion } from 'framer-motion'
import { 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  Instagram, 
  Sparkles,
  Heart,
  Scissors,
  Palette,
  Clock,
  CheckCircle
} from 'lucide-react'
import './App.css'

// Componente de Canvas Interativo com efeito 'particles network cursor'
const InteractiveCanvas = () => {
  const canvasRef = useRef(null)
  const animationFrameId = useRef(null)
  const particles = useRef([])
  const mouse = useRef({ x: undefined, y: undefined })

  const Particle = function(x, y, directionX, directionY, size, color) {
    this.x = x
    this.y = y
    this.directionX = directionX
    this.directionY = directionY
    this.size = size
    this.color = color
  }

  Particle.prototype.draw = function(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false)
    ctx.fillStyle = this.color
    ctx.fill()
  }

  Particle.prototype.update = function(ctx, canvas) {
    // Check if particle is still within canvas
    if (this.x + this.size > canvas.width || this.x - this.size < 0) {
      this.directionX = -this.directionX
    }
    if (this.y + this.size > canvas.height || this.y - this.size < 0) {
      this.directionY = -this.directionY
    }

    this.x += this.directionX
    this.y += this.directionY

    // Mouse interaction (repulsion)
    if (mouse.current.x !== undefined && mouse.current.y !== undefined) {
      const dx = mouse.current.x - this.x;
      const dy = mouse.current.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 100) {
        const angle = Math.atan2(dy, dx);
        const force = (100 - distance) / 100; // Normalized force
        const repulsionStrength = 5; // How strong the repulsion is

        this.x -= Math.cos(angle) * force * repulsionStrength;
        this.y -= Math.sin(angle) * force * repulsionStrength;
      }
    }

    this.draw(ctx)
  }

  const connect = (ctx, canvas) => {
    let opacityValue = 1
    for (let a = 0; a < particles.current.length; a++) {
      for (let b = a; b < particles.current.length; b++) {
        const distance = Math.sqrt(
          Math.pow(particles.current[a].x - particles.current[b].x, 2) +
          Math.pow(particles.current[a].y - particles.current[b].y, 2)
        )
        if (distance < 100) {
          opacityValue = 1 - (distance / 100)
          ctx.strokeStyle = `rgba(147, 51, 234, ${opacityValue})` // Roxo com opacidade
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(particles.current[a].x, particles.current[a].y)
          ctx.lineTo(particles.current[b].x, particles.current[b].y)
          ctx.stroke()
        }
      }
    }
  }

  const animateParticles = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = 0; i < particles.current.length; i++) {
      particles.current[i].update(ctx, canvas)
    }
    connect(ctx, canvas)
    animationFrameId.current = requestAnimationFrame(animateParticles)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    // Set canvas dimensions to match its parent (HeroSection)
    const parent = canvas.parentElement;
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    // Initialize particles
    particles.current = []
    for (let i = 0; i < (canvas.width * canvas.height) / 9000; i++) {
      const size = (Math.random() * 5) + 1 // Tamanho da partícula
      const x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2)
      const y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2)
      const directionX = (Math.random() * 0.5) - 0.25 // Velocidade X
      const directionY = (Math.random() * 0.5) - 0.25 // Velocidade Y
      const color = 'rgba(255, 255, 255, 0.8)' // Cor das partículas (branco)
      particles.current.push(new Particle(x, y, directionX, directionY, size, color))
    }

    const handleMouseMove = (e) => {
      // Adjust mouse coordinates relative to the canvas position
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
    }

    const handleMouseOut = () => {
      mouse.current.x = undefined
      mouse.current.y = undefined
    }

    const handleResize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
      // Re-initialize particles on resize for better distribution
      particles.current = []
      for (let i = 0; i < (canvas.width * canvas.height) / 9000; i++) {
        const size = (Math.random() * 5) + 1
        const x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2)
        const y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2)
        const directionX = (Math.random() * 0.5) - 0.25
        const directionY = (Math.random() * 0.5) - 0.25
        const color = 'rgba(255, 255, 255, 0.8)'
        particles.current.push(new Particle(x, y, directionX, directionY, size, color))
      }
    }

    // Attach event listeners to the canvas itself
    canvas.addEventListener('mousemove', handleMouseMove)
    canvas.addEventListener('mouseout', handleMouseOut)
    window.addEventListener('resize', handleResize)

    animationFrameId.current = requestAnimationFrame(animateParticles)

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove)
      canvas.removeEventListener('mouseout', handleMouseOut)
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId.current)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 z-0"
    />
  )
}

// Componente Header
const Header = () => {
  return (
    <motion.header 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-purple-100"
    >
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Sparkles className="h-8 w-8 text-purple-600" />
          <span className="text-2xl font-bold text-purple-800">Nail Studio</span>
        </div>
        <nav className="hidden md:flex space-x-8">
          <a href="#sobre" className="text-gray-700 hover:text-purple-600 transition-colors">Sobre</a>
          <a href="#servicos" className="text-gray-700 hover:text-purple-600 transition-colors">Serviços</a>
          <a href="#precos" className="text-gray-700 hover:text-purple-600 transition-colors">Preços</a>
          <a href="#depoimentos" className="text-gray-700 hover:text-purple-600 transition-colors">Depoimentos</a>
          <a href="#contato" className="text-gray-700 hover:text-purple-600 transition-colors">Contato</a>
        </nav>
        <Button className="bg-purple-600 hover:bg-purple-700">
          Agendar Agora
        </Button>
      </div>
    </motion.header>
  )
}

// Seção Hero
const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-white overflow-hidden">
      <InteractiveCanvas />
      <div className="container mx-auto px-4 text-center z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <h1 className="text-5xl md:text-7xl font-bold text-purple-800 mb-6">
            Unhas <span className="text-purple-600">Perfeitas</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Transforme suas unhas em obras de arte com nossa manicure profissional
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 text-lg">
              <Heart className="mr-2 h-5 w-5" />
              Agende seu Horário Agora
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

// Seção Sobre
const AboutSection = () => {
  return (
    <section id="sobre" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-purple-800 mb-6">Sobre Mim</h2>
          <div className="max-w-3xl mx-auto">
            <p className="text-lg text-gray-600 mb-6">
              Sou uma manicure profissional com mais de 5 anos de experiência, especializada em 
              nail art e cuidados com as unhas. Minha paixão é transformar suas unhas em verdadeiras 
              obras de arte, sempre priorizando a saúde e beleza.
            </p>
            <p className="text-lg text-gray-600">
              Utilizo apenas produtos de alta qualidade e técnicas modernas para garantir 
              resultados duradouros e satisfação total das minhas clientes.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// Seção Serviços
const ServicesSection = () => {
  const services = [
    {
      icon: <Scissors className="h-8 w-8" />,
      title: "Manicure Tradicional",
      description: "Cuidado completo das unhas com esmaltação tradicional"
    },
    {
      icon: <Palette className="h-8 w-8" />,
      title: "Nail Art",
      description: "Desenhos personalizados e arte nas unhas"
    },
    {
      icon: <Sparkles className="h-8 w-8" />,
      title: "Esmaltação em Gel",
      description: "Esmaltação duradoura com acabamento profissional"
    },
    {
      icon: <Heart className="h-8 w-8" />,
      title: "Spa das Unhas",
      description: "Tratamento relaxante e hidratante para mãos e unhas"
    }
  ]

  return (
    <section id="servicos" className="py-20 bg-purple-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-purple-800 mb-6">Nossos Serviços</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Oferecemos uma ampla gama de serviços para cuidar da beleza e saúde das suas unhas
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
            >
              <Card className="text-center h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full text-purple-600 w-fit">
                    {service.icon}
                  </div>
                  <CardTitle className="text-purple-800">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">
                    {service.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Seção Preços
const PricingSection = () => {
  const prices = [
    {
      service: "Manicure Tradicional",
      price: "R$ 25,00",
      duration: "45 min",
      features: ["Cutícula", "Esmaltação", "Hidratação"]
    },
    {
      service: "Nail Art Simples",
      price: "R$ 35,00",
      duration: "60 min",
      features: ["Manicure completa", "Desenho personalizado", "Acabamento especial"]
    },
    {
      service: "Esmaltação em Gel",
      price: "R$ 45,00",
      duration: "75 min",
      features: ["Manicure completa", "Esmaltação em gel", "Duração de 3 semanas"]
    },
    {
      service: "Spa das Unhas",
      price: "R$ 60,00",
      duration: "90 min",
      features: ["Tratamento completo", "Hidratação profunda", "Massagem relaxante"]
    }
  ]

  return (
    <section id="precos" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-purple-800 mb-6">Preços</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Preços justos e transparentes para todos os nossos serviços
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {prices.map((item, index) => (
            <motion.div
              key={index}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
            >
              <Card className="text-center h-full hover:shadow-lg transition-all">
                <CardHeader>
                  <CardTitle className="text-purple-800">{item.service}</CardTitle>
                  <div className="text-3xl font-bold text-purple-600">{item.price}</div>
                  <div className="flex items-center justify-center text-gray-500">
                    <Clock className="h-4 w-4 mr-1" />
                    {item.duration}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {item.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center justify-center text-gray-600">
                        <CheckCircle className="h-4 w-4 mr-2 text-purple-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Seção Depoimentos
const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Maria Silva",
      rating: 5,
      comment: "Excelente profissional! Minhas unhas ficaram perfeitas e o atendimento foi maravilhoso."
    },
    {
      name: "Ana Costa",
      rating: 5,
      comment: "Adorei o nail art que ela fez! Super criativa e cuidadosa. Recomendo muito!"
    },
    {
      name: "Juliana Santos",
      rating: 5,
      comment: "Sempre saio de lá com as unhas lindas. Profissional de confiança e muito talentosa."
    }
  ]

  return (
    <section id="depoimentos" className="py-20 bg-purple-50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-purple-800 mb-6">Depoimentos</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Veja o que nossas clientes dizem sobre nosso trabalho
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="text-center h-full hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <CardTitle className="text-purple-800">{testimonial.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 italic">
                    " {testimonial.comment}"
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// Seção Contato
const ContactSection = () => {
  return (
    <section id="contato" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-purple-800 mb-6">Contato</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Entre em contato conosco para agendar seu horário
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full text-purple-600 w-fit">
              <Phone className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-purple-800 mb-2">WhatsApp</h3>
            <p className="text-gray-600">(11) 99999-9999</p>
          </motion.div>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full text-purple-600 w-fit">
              <Instagram className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-purple-800 mb-2">Instagram</h3>
            <p className="text-gray-600">@nailstudio</p>
          </motion.div>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full text-purple-600 w-fit">
              <Mail className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-purple-800 mb-2">E-mail</h3>
            <p className="text-gray-600">contato@nailstudio.com</p>
          </motion.div>

          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full text-purple-600 w-fit">
              <MapPin className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-semibold text-purple-800 mb-2">Endereço</h3>
            <p className="text-gray-600">Rua das Flores, 123<br />São Paulo - SP</p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// Call to Action Final
const CTASection = () => {
  return (
    <section className="py-20 bg-gradient-to-r from-purple-600 to-purple-800">
      <div className="container mx-auto px-4 text-center">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-white mb-6">
            Pronta para ter unhas perfeitas?
          </h2>
          <p className="text-xl text-purple-100 mb-8 max-w-2xl mx-auto">
            Agende seu horário agora e transforme suas unhas em verdadeiras obras de arte
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button size="lg" className="bg-white text-purple-600 hover:bg-purple-50 px-8 py-4 text-lg font-semibold">
              <Sparkles className="mr-2 h-5 w-5" />
              Agende seu Horário Agora
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

// Footer
const Footer = () => {
  return (
    <footer className="bg-purple-900 text-white py-8">
      <div className="container mx-auto px-4 text-center">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Sparkles className="h-6 w-6 text-purple-300" />
          <span className="text-xl font-bold">Nail Studio</span>
        </div>
        <p className="text-purple-200">
          © 2024 Nail Studio. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  )
}

// Componente Principal
function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <PricingSection />
      <TestimonialsSection />
      <ContactSection />
      <CTASection />
      <Footer />
    </div>
  )
}

export default App


