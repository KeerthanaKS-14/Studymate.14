"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, ChevronLeft, ChevronRight, RotateCcw, Check, X, Home, LogOut, Trophy, Target } from "lucide-react"

interface Flashcard {
  id: number
  front: string
  back: string
  category: string
  difficulty?: "easy" | "medium" | "hard"
  source?: string
}

interface FlashcardSession {
  correct: number
  incorrect: number
  total: number
}

const sampleFlashcards: Flashcard[] = []

export default function FlashcardsPage() {
  const [user, setUser] = useState<any>(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [session, setSession] = useState<FlashcardSession>({ correct: 0, incorrect: 0, total: 0 })
  const [allFlashcards, setAllFlashcards] = useState<Flashcard[]>([])
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("studymate_current_user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    const savedFlashcards = localStorage.getItem("studymate_flashcards")
    if (savedFlashcards) {
      const parsedFlashcards = JSON.parse(savedFlashcards)
      setAllFlashcards(parsedFlashcards)
    }
  }, [router])

  const filteredCards = allFlashcards
  const currentCard = filteredCards[currentCardIndex]

  const handleLogout = () => {
    localStorage.removeItem("studymate_current_user")
    router.push("/")
  }

  const flipCard = () => {
    setIsFlipped(!isFlipped)
  }

  const handleAnswer = (isCorrect: boolean) => {
    setSession((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1),
      total: prev.total + 1,
    }))

    setTimeout(() => {
      if (currentCardIndex < filteredCards.length - 1) {
        setCurrentCardIndex((prev) => prev + 1)
      } else {
        setCurrentCardIndex(0)
      }
      setIsFlipped(false)
    }, 500)
  }

  const nextCard = () => {
    if (currentCardIndex < filteredCards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1)
    } else {
      setCurrentCardIndex(0)
    }
    setIsFlipped(false)
  }

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1)
    } else {
      setCurrentCardIndex(filteredCards.length - 1)
    }
    setIsFlipped(false)
  }

  const resetSession = () => {
    setSession({ correct: 0, incorrect: 0, total: 0 })
    setCurrentCardIndex(0)
    setIsFlipped(false)
  }

  if (filteredCards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white">
        <header className="bg-white/80 backdrop-blur-sm border-b border-violet-100 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-8 w-8 text-violet-600" />
                <h1 className="text-2xl font-bold text-gray-900">StudyMate</h1>
              </div>

              <nav className="hidden md:flex items-center gap-6">
                <Link href="/dashboard" className="text-gray-600 hover:text-violet-600 transition-colors">
                  Dashboard
                </Link>
                <Link href="/flashcards" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
                  Flashcards
                </Link>
                <Link href="/quiz" className="text-gray-600 hover:text-violet-600 transition-colors">
                  Quizzes
                </Link>
                <Link href="/progress" className="text-gray-600 hover:text-violet-600 transition-colors">
                  Progress
                </Link>
                <Link href="/profile" className="text-gray-600 hover:text-violet-600 transition-colors">
                  Profile
                </Link>
              </nav>

              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="text-gray-600 hover:text-violet-600">
                    <Home className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-600 hover:text-red-600">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8">
              <Brain className="h-24 w-24 text-violet-300 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-gray-900 mb-4">No Flashcards Available</h2>
              <p className="text-lg text-gray-600 mb-8">
                Upload a PDF document to automatically generate personalized flashcards for your study sessions.
              </p>
              <Link href="/dashboard">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3">
                  Upload Your First PDF
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const progressPercentage = filteredCards.length > 0 ? ((currentCardIndex + 1) / filteredCards.length) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white">
      <header className="bg-white/80 backdrop-blur-sm border-b border-violet-100 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="h-8 w-8 text-violet-600" />
              <h1 className="text-2xl font-bold text-gray-900">StudyMate</h1>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className="text-gray-600 hover:text-violet-600 transition-colors">
                Dashboard
              </Link>
              <Link href="/flashcards" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
                Flashcards
              </Link>
              <Link href="/quiz" className="text-gray-600 hover:text-violet-600 transition-colors">
                Quizzes
              </Link>
              <Link href="/progress" className="text-gray-600 hover:text-violet-600 transition-colors">
                Progress
              </Link>
              <Link href="/profile" className="text-gray-600 hover:text-violet-600 transition-colors">
                Profile
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-gray-600 hover:text-violet-600">
                  <Home className="h-4 w-4" />
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-600 hover:text-red-600">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">PDF Flashcards Study Session</h2>
          <p className="text-lg text-gray-600">Study with flashcards generated from your uploaded PDFs</p>
        </div>

        <div className="max-w-4xl mx-auto mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="border-violet-100">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{currentCardIndex + 1}</div>
                <div className="text-sm text-gray-600">of {filteredCards.length}</div>
                <div className="text-xs text-gray-500 mt-1">PDF Flashcards</div>
              </CardContent>
            </Card>

            <Card className="border-green-100">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{session.correct}</div>
                <div className="text-sm text-gray-600">Correct</div>
              </CardContent>
            </Card>

            <Card className="border-red-100">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{session.incorrect}</div>
                <div className="text-sm text-gray-600">Incorrect</div>
              </CardContent>
            </Card>

            <Card className="border-violet-100">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-violet-600">
                  {session.total > 0 ? Math.round((session.correct / session.total) * 100) : 0}%
                </div>
                <div className="text-sm text-gray-600">Accuracy</div>
              </CardContent>
            </Card>
          </div>

          <div className="mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </div>

        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative h-80 perspective-1000">
            <div
              className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d cursor-pointer ${
                isFlipped ? "rotate-y-180" : ""
              }`}
              onClick={flipCard}
            >
              <Card className="absolute inset-0 backface-hidden border-violet-200 bg-white shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-8 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">{currentCard?.category}</Badge>
                    <div className="flex gap-2">
                      {currentCard?.difficulty && (
                        <Badge
                          variant="outline"
                          className={`${
                            currentCard?.difficulty === "easy"
                              ? "border-green-200 text-green-700"
                              : currentCard?.difficulty === "medium"
                                ? "border-yellow-200 text-yellow-700"
                                : "border-red-200 text-red-700"
                          }`}
                        >
                          {currentCard?.difficulty}
                        </Badge>
                      )}
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                        📄 PDF
                      </Badge>
                    </div>
                  </div>

                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-xl font-medium text-gray-900 text-center leading-relaxed">
                      {currentCard?.front}
                    </p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-gray-500">Click to reveal answer</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="absolute inset-0 backface-hidden rotate-y-180 border-violet-200 bg-gradient-to-br from-violet-50 to-white shadow-lg">
                <CardContent className="p-8 h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">Answer</Badge>
                    <div className="flex gap-2">
                      {currentCard?.difficulty && (
                        <Badge
                          variant="outline"
                          className={`${
                            currentCard?.difficulty === "easy"
                              ? "border-green-200 text-green-700"
                              : currentCard?.difficulty === "medium"
                                ? "border-yellow-200 text-yellow-700"
                                : "border-red-200 text-red-700"
                          }`}
                        >
                          {currentCard?.difficulty}
                        </Badge>
                      )}
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                        📄 PDF
                      </Badge>
                    </div>
                  </div>

                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-lg text-gray-800 text-center leading-relaxed">{currentCard?.back}</p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-gray-500">Did you get it right?</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="flex justify-center gap-4 mb-6">
            <Button
              variant="outline"
              size="lg"
              onClick={prevCard}
              className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
            >
              <ChevronLeft className="h-5 w-5 mr-2" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={flipCard}
              className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Flip Card
            </Button>

            <Button
              variant="outline"
              size="lg"
              onClick={nextCard}
              className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
            >
              Next
              <ChevronRight className="h-5 w-5 ml-2" />
            </Button>
          </div>

          {isFlipped && (
            <div className="flex justify-center gap-4 mb-6">
              <Button size="lg" onClick={() => handleAnswer(false)} className="bg-red-500 hover:bg-red-600 text-white">
                <X className="h-5 w-5 mr-2" />
                Incorrect
              </Button>

              <Button
                size="lg"
                onClick={() => handleAnswer(true)}
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                <Check className="h-5 w-5 mr-2" />
                Correct
              </Button>
            </div>
          )}

          <div className="text-center">
            <Button variant="ghost" onClick={resetSession} className="text-gray-600 hover:text-violet-600">
              <Target className="h-4 w-4 mr-2" />
              Reset Session
            </Button>
          </div>
        </div>

        {session.total > 0 && (
          <div className="max-w-md mx-auto mt-8">
            <Card className="border-violet-100 bg-gradient-to-br from-violet-600 to-violet-700 text-white">
              <CardContent className="p-6 text-center">
                <Trophy className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium mb-1">
                  {session.correct > session.incorrect
                    ? "Great job! You're mastering your material!"
                    : "Keep going! Practice makes perfect!"}
                </p>
                <p className="text-violet-100 text-sm">
                  You've answered {session.total} cards with {Math.round((session.correct / session.total) * 100)}%
                  accuracy
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  )
}
