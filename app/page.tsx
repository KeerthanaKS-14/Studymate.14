import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Brain, Trophy, Users } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-8 w-8 text-violet-600" />
            <h1 className="text-2xl font-bold text-gray-900">StudyMate</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-violet-600">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="bg-violet-600 hover:bg-violet-700 text-white">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-6 font-sans">Unlock Your Learning Potential!</h2>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Master any subject with interactive quizzes, smart flashcards, and personalized progress tracking. Join
            thousands of students already excelling with StudyMate.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Excel</h3>
          <p className="text-lg text-gray-600">Powerful tools designed to make learning engaging and effective</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-violet-100 hover:border-violet-200 transition-colors">
            <CardHeader className="text-center">
              <BookOpen className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <CardTitle className="text-xl font-bold">Smart Flashcards</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Interactive flashcards with spaced repetition to maximize retention and learning efficiency.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-violet-100 hover:border-violet-200 transition-colors">
            <CardHeader className="text-center">
              <Brain className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <CardTitle className="text-xl font-bold">Adaptive Quizzes</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Personalized quizzes that adapt to your learning pace and focus on areas that need improvement.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-violet-100 hover:border-violet-200 transition-colors">
            <CardHeader className="text-center">
              <Trophy className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <CardTitle className="text-xl font-bold">Progress Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Detailed analytics and progress tracking to monitor your learning journey and celebrate achievements.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-violet-100 hover:border-violet-200 transition-colors">
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <CardTitle className="text-xl font-bold">Leaderboards</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Compete with friends and classmates on leaderboards to stay motivated and engaged.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-violet-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Ready to Transform Your Learning?</h3>
          <p className="text-xl mb-8 text-violet-100">
            Join over 10,000 students who have already improved their grades with StudyMate
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-violet-600 hover:bg-gray-100 px-8 py-3 text-lg">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-6 w-6 text-violet-400" />
            <span className="text-lg font-bold">StudyMate</span>
          </div>
          <p className="text-gray-400">© 2024 StudyMate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
