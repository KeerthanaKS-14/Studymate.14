"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, Clock, Home, LogOut, Trophy, Target, CheckCircle, XCircle, RotateCcw } from "lucide-react"

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
  category: string
  difficulty?: "easy" | "medium" | "hard"
  explanation: string
  source?: string
}

interface QuizResult {
  questionId: number
  selectedAnswer: number
  isCorrect: boolean
  timeSpent: number
}

const sampleQuestions: QuizQuestion[] = []

type QuizState = "setup" | "active" | "completed"

const QuizPage = () => {
  const [user, setUser] = useState<any>(null)
  const [quizState, setQuizState] = useState<QuizState>("setup")
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [results, setResults] = useState<QuizResult[]>([])
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())
  const [allQuestions, setAllQuestions] = useState<QuizQuestion[]>([])
  const router = useRouter()

  const handleLogout = () => {
    localStorage.removeItem("studymate_current_user")
    router.push("/")
  }

  useEffect(() => {
    const userData = localStorage.getItem("studymate_current_user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    const savedQuestions = localStorage.getItem("studymate_questions")
    if (savedQuestions) {
      const parsedQuestions = JSON.parse(savedQuestions)
      setAllQuestions(parsedQuestions)
    }
  }, [router])

  if (allQuestions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white">
        {/* Header */}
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
                <Link href="/flashcards" className="text-gray-600 hover:text-violet-600 transition-colors">
                  Flashcards
                </Link>
                <Link href="/quiz" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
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
              <h2 className="text-3xl font-bold text-gray-900 mb-4">No Quizzes Available</h2>
              <p className="text-lg text-gray-600 mb-8">
                Upload a PDF document to automatically generate personalized quiz questions for your study sessions.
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

  const filteredQuestions = allQuestions
  const currentQuestion = filteredQuestions[currentQuestionIndex]

  const startQuiz = () => {
    setQuizState("active")
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setResults([])
    setTimeLeft(300)
    setQuestionStartTime(Date.now())
  }

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex)
  }

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return

    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000)
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer

    const result: QuizResult = {
      questionId: currentQuestion.id,
      selectedAnswer,
      isCorrect,
      timeSpent,
    }

    setResults((prev) => [...prev, result])

    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
      setSelectedAnswer(null)
      setQuestionStartTime(Date.now())
    } else {
      handleSubmitQuiz()
    }
  }

  const handleSubmitQuiz = () => {
    if (selectedAnswer !== null && currentQuestion) {
      const timeSpent = Math.round((Date.now() - questionStartTime) / 1000)
      const isCorrect = selectedAnswer === currentQuestion.correctAnswer

      const finalResult: QuizResult = {
        questionId: currentQuestion.id,
        selectedAnswer,
        isCorrect,
        timeSpent,
      }

      setResults((prev) => [...prev, finalResult])
    }

    const finalResults =
      selectedAnswer !== null && currentQuestion
        ? [
            ...results,
            {
              questionId: currentQuestion.id,
              selectedAnswer,
              isCorrect: selectedAnswer === currentQuestion.correctAnswer,
              timeSpent: Math.round((Date.now() - questionStartTime) / 1000),
            },
          ]
        : results

    const correctCount = finalResults.filter((r) => r.isCorrect).length
    const totalCount = finalResults.length
    const quizScore = Math.round((correctCount / totalCount) * 100)
    const totalTimeSpent = Math.round(finalResults.reduce((acc, r) => acc + r.timeSpent, 0) / 60) // Convert to minutes

    // Update progress in localStorage
    const savedProgress = localStorage.getItem("studymate_progress")
    const currentProgress = savedProgress
      ? JSON.parse(savedProgress)
      : {
          totalQuizzes: 0,
          totalFlashcards: 0,
          averageScore: 0,
          studyStreak: 0,
          totalStudyTime: 0,
          weeklyGoal: 360,
          weeklyProgress: 0,
          subjectProgress: [],
          recentScores: [],
          achievements: [],
          weeklyActivity: [],
        }

    if (!Array.isArray(currentProgress.recentScores)) {
      currentProgress.recentScores = []
    }
    if (!Array.isArray(currentProgress.subjectProgress)) {
      currentProgress.subjectProgress = []
    }
    if (!Array.isArray(currentProgress.achievements)) {
      currentProgress.achievements = [
        { id: "1", name: "First Steps", description: "Complete your first quiz", earned: false },
        { id: "2", name: "Quick Learner", description: "Complete 5 quizzes in one day", earned: false },
        { id: "3", name: "Perfect Score", description: "Score 100% on any quiz", earned: false },
        { id: "4", name: "Consistent", description: "Maintain a 7-day study streak", earned: false },
        { id: "5", name: "Scholar", description: "Complete 50 quizzes", earned: false },
        { id: "6", name: "Master", description: "Achieve 95% average score", earned: false },
      ]
    }
    if (!Array.isArray(currentProgress.weeklyActivity)) {
      currentProgress.weeklyActivity = [
        { day: "Mon", minutes: 0 },
        { day: "Tue", minutes: 0 },
        { day: "Wed", minutes: 0 },
        { day: "Thu", minutes: 0 },
        { day: "Fri", minutes: 0 },
        { day: "Sat", minutes: 0 },
        { day: "Sun", minutes: 0 },
      ]
    }

    // Calculate new average score
    const newTotalQuizzes = (currentProgress.totalQuizzes || 0) + 1
    const newAverageScore = Math.round(
      ((currentProgress.averageScore || 0) * (currentProgress.totalQuizzes || 0) + quizScore) / newTotalQuizzes,
    )

    // Update recent scores (keep last 7)
    const newRecentScores = [...currentProgress.recentScores, quizScore].slice(-7)

    // Update subject progress
    const subjectProgress = [...currentProgress.subjectProgress]
    const subjectIndex = subjectProgress.findIndex((s) => s.subject === "PDF")

    if (subjectIndex >= 0) {
      const subject = subjectProgress[subjectIndex]
      const newQuizCount = subject.quizzes + 1
      const newSubjectScore = Math.round((subject.score * subject.quizzes + quizScore) / newQuizCount)
      subjectProgress[subjectIndex] = {
        ...subject,
        score: newSubjectScore,
        quizzes: newQuizCount,
      }
    } else {
      subjectProgress.push({
        subject: "PDF",
        score: quizScore,
        quizzes: 1,
      })
    }

    // Update achievements
    const achievements = [...currentProgress.achievements]
    const today = new Date().toISOString().split("T")[0]

    // First Steps achievement
    if (!achievements.find((a) => a.id === "1")?.earned) {
      const firstSteps = achievements.find((a) => a.id === "1")
      if (firstSteps) {
        firstSteps.earned = true
        firstSteps.date = today
      }
    }

    // Perfect Score achievement
    if (quizScore === 100 && !achievements.find((a) => a.id === "3")?.earned) {
      const perfectScore = achievements.find((a) => a.id === "3")
      if (perfectScore) {
        perfectScore.earned = true
        perfectScore.date = today
      }
    }

    // Master achievement (95% average)
    if (newAverageScore >= 95 && !achievements.find((a) => a.id === "6")?.earned) {
      const master = achievements.find((a) => a.id === "6")
      if (master) {
        master.earned = true
        master.date = today
      }
    }

    // Scholar achievement (50 quizzes)
    if (newTotalQuizzes >= 50 && !achievements.find((a) => a.id === "5")?.earned) {
      const scholar = achievements.find((a) => a.id === "5")
      if (scholar) {
        scholar.earned = true
        scholar.date = today
      }
    }

    // Update weekly activity (add to today)
    const weeklyActivity = [...currentProgress.weeklyActivity]
    const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1 // Convert Sunday=0 to index 6
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    const todayActivity = weeklyActivity.find((day) => day.day === days[todayIndex])
    if (todayActivity) {
      todayActivity.minutes += totalTimeSpent
    }

    const updatedProgress = {
      ...currentProgress,
      totalQuizzes: newTotalQuizzes,
      averageScore: newAverageScore,
      totalStudyTime: (currentProgress.totalStudyTime || 0) + totalTimeSpent,
      weeklyProgress: (currentProgress.weeklyProgress || 0) + totalTimeSpent,
      subjectProgress,
      recentScores: newRecentScores,
      achievements,
      weeklyActivity,
      studyStreak: (currentProgress.studyStreak || 0) + (newTotalQuizzes === 1 ? 1 : 0), // Simple streak logic
    }

    localStorage.setItem("studymate_progress", JSON.stringify(updatedProgress))

    setQuizState("completed")
  }

  const resetQuiz = () => {
    setQuizState("setup")
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setResults([])
    setTimeLeft(300)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const correctAnswers = results.filter((r) => r.isCorrect).length
  const totalQuestions = results.length
  const scorePercentage = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white">
      {/* Header */}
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
              <Link href="/flashcards" className="text-gray-600 hover:text-violet-600 transition-colors">
                Flashcards
              </Link>
              <Link href="/quiz" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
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
        {/* Quiz Setup */}
        {quizState === "setup" && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Start a PDF Quiz</h2>
              <p className="text-lg text-gray-600">
                Test your knowledge with questions generated from your uploaded PDF documents
              </p>
            </div>

            {/* Quiz Info */}
            <Card className="border-violet-100 mb-6">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-violet-600">{filteredQuestions.length}</div>
                    <div className="text-sm text-gray-600">Questions</div>
                    <div className="text-xs text-gray-500 mt-1">From your uploaded PDFs</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-violet-600">5:00</div>
                    <div className="text-sm text-gray-600">Time Limit</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-violet-600">Multiple Choice</div>
                    <div className="text-sm text-gray-600">Format</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="text-center">
              <Button size="lg" onClick={startQuiz} className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3">
                Start Quiz
              </Button>
            </div>
          </div>
        )}

        {/* Active Quiz */}
        {quizState === "active" && currentQuestion && (
          <div className="max-w-3xl mx-auto">
            {/* Quiz Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-4">
                <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">{currentQuestion.category}</Badge>
                {currentQuestion.difficulty && (
                  <Badge
                    variant="outline"
                    className={`${
                      currentQuestion.difficulty === "easy"
                        ? "border-green-200 text-green-700"
                        : currentQuestion.difficulty === "medium"
                          ? "border-yellow-200 text-yellow-700"
                          : "border-red-200 text-red-700"
                    }`}
                  >
                    {currentQuestion.difficulty}
                  </Badge>
                )}
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                  📄 From PDF
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-lg font-medium">
                <Clock className="h-5 w-5 text-violet-600" />
                <span className={timeLeft < 60 ? "text-red-600" : "text-violet-600"}>{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Progress */}
            <div className="mb-8">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">
                  Question {currentQuestionIndex + 1} of {filteredQuestions.length}
                </span>
                <span className="font-medium">
                  {Math.round(((currentQuestionIndex + 1) / filteredQuestions.length) * 100)}%
                </span>
              </div>
              <Progress value={((currentQuestionIndex + 1) / filteredQuestions.length) * 100} className="h-2" />
            </div>

            {/* Question */}
            <Card className="border-violet-100 mb-8">
              <CardContent className="p-8">
                <h3 className="text-xl font-medium text-gray-900 mb-6 leading-relaxed">{currentQuestion.question}</h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                        selectedAnswer === index
                          ? "border-violet-500 bg-violet-50 text-violet-900"
                          : "border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            selectedAnswer === index ? "border-violet-500 bg-violet-500" : "border-gray-300"
                          }`}
                        >
                          {selectedAnswer === index && <div className="w-2 h-2 bg-white rounded-full"></div>}
                        </div>
                        <span className="text-lg">{option}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={handleSubmitQuiz}
                className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
              >
                Submit Quiz
              </Button>

              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="bg-violet-600 hover:bg-violet-700 text-white"
              >
                {currentQuestionIndex < filteredQuestions.length - 1 ? "Next Question" : "Finish Quiz"}
              </Button>
            </div>
          </div>
        )}

        {/* Quiz Results */}
        {quizState === "completed" && (
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="mb-4">
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
                <p className="text-lg text-gray-600">Here's how you performed on your PDF quiz</p>
              </div>

              {/* Score Summary */}
              <div className="grid md:grid-cols-4 gap-4 mb-8">
                <Card className="border-violet-100">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-violet-600">{scorePercentage}%</div>
                    <div className="text-sm text-gray-600">Overall Score</div>
                  </CardContent>
                </Card>

                <Card className="border-green-100">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-green-600">{correctAnswers}</div>
                    <div className="text-sm text-gray-600">Correct</div>
                  </CardContent>
                </Card>

                <Card className="border-red-100">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-red-600">{totalQuestions - correctAnswers}</div>
                    <div className="text-sm text-gray-600">Incorrect</div>
                  </CardContent>
                </Card>

                <Card className="border-blue-100">
                  <CardContent className="p-6 text-center">
                    <div className="text-3xl font-bold text-blue-600">
                      {Math.round(results.reduce((acc, r) => acc + r.timeSpent, 0) / results.length)}s
                    </div>
                    <div className="text-sm text-gray-600">Avg. Time</div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Detailed Results */}
            <Card className="border-violet-100 mb-8">
              <CardHeader>
                <CardTitle>Question Review</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredQuestions.map((question, index) => {
                    const result = results.find((r) => r.questionId === question.id)
                    if (!result) return null

                    return (
                      <div
                        key={question.id}
                        className={`p-4 rounded-lg border-2 ${
                          result.isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            {result.isCorrect ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-medium text-gray-900">{question.question}</p>
                              <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                📄 PDF
                              </Badge>
                            </div>
                            <div className="text-sm space-y-1">
                              <p>
                                <span className="text-gray-600">Your answer:</span>{" "}
                                <span className={result.isCorrect ? "text-green-700" : "text-red-700"}>
                                  {question.options[result.selectedAnswer]}
                                </span>
                              </p>
                              {!result.isCorrect && (
                                <p>
                                  <span className="text-gray-600">Correct answer:</span>{" "}
                                  <span className="text-green-700">{question.options[question.correctAnswer]}</span>
                                </p>
                              )}
                              <p className="text-gray-600 text-xs mt-2">{question.explanation}</p>
                            </div>
                          </div>
                          <div className="text-right text-sm text-gray-500">
                            <p>{result.timeSpent}s</p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-center gap-4">
              <Button
                variant="outline"
                onClick={resetQuiz}
                className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Take Another Quiz
              </Button>

              <Link href="/dashboard">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white">
                  <Target className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>

            {/* Motivational Message */}
            <div className="max-w-md mx-auto mt-8">
              <Card className="border-violet-100 bg-gradient-to-br from-violet-600 to-violet-700 text-white">
                <CardContent className="p-6 text-center">
                  <p className="font-medium mb-1">
                    {scorePercentage >= 80
                      ? "Excellent work! You're mastering your PDF material!"
                      : scorePercentage >= 60
                        ? "Good job! Keep studying your PDFs to improve further!"
                        : "Keep studying! Your PDF knowledge will improve with practice!"}
                  </p>
                  <p className="text-violet-100 text-sm">You scored {scorePercentage}% on this PDF quiz</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizPage
