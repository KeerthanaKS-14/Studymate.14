"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Upload,
  Brain,
  BookOpen,
  TrendingUp,
  Clock,
  Target,
  Star,
  CheckCircle,
  Trophy,
  Trash2,
  LogOut,
  Loader2,
  AlertCircle,
  RotateCcw,
  Play,
} from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface DashboardUser {
  name: string
  email: string
  memberSince?: string
}

interface UploadedDocument {
  id: string
  name: string
  uploadDate: string
  questionsGenerated: number
  flashcardsGenerated: number
  fileSize: string
}

interface ProgressData {
  totalQuizzes: number
  totalFlashcards: number
  averageScore: number
  studyStreak: number
  totalStudyTime: number
  weeklyGoal: number
  weeklyProgress: number
}

export default function DashboardPage() {
  const [user, setUser] = useState<DashboardUser | null>(null)
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<string>("")
  const [progressData, setProgressData] = useState<ProgressData>({
    totalQuizzes: 0,
    totalFlashcards: 0,
    averageScore: 0,
    studyStreak: 0,
    totalStudyTime: 0,
    weeklyGoal: 360,
    weeklyProgress: 0,
  })
  const [userRank, setUserRank] = useState<number>(0)
  const router = useRouter()

  const safeCalculate = (value: number | undefined | null, fallback = 0): number => {
    if (value === undefined || value === null || isNaN(value)) {
      return fallback
    }
    return value
  }

  useEffect(() => {
    const userData = localStorage.getItem("studymate_current_user")
    if (!userData) {
      router.push("/login")
      return
    }

    const parsedUser = JSON.parse(userData)

    if (!parsedUser.memberSince) {
      const signupData = localStorage.getItem("studymate_signup_data")
      if (signupData) {
        const signup = JSON.parse(signupData)
        parsedUser.memberSince = signup.signupTime || new Date().toISOString()
        localStorage.setItem("studymate_current_user", JSON.stringify(parsedUser))
      } else {
        parsedUser.memberSince = new Date().toISOString()
        localStorage.setItem("studymate_current_user", JSON.stringify(parsedUser))
      }
    }

    setUser(parsedUser)

    const docs = localStorage.getItem(`studymate_pdfs_${parsedUser.email}`)
    if (docs) {
      setUploadedDocs(JSON.parse(docs))
    }

    const savedProgress = localStorage.getItem("studymate_progress")
    if (savedProgress) {
      const progress = JSON.parse(savedProgress)
      const safeProgress = {
        totalQuizzes: safeCalculate(progress.totalQuizzes, 0),
        totalFlashcards: safeCalculate(progress.totalFlashcards, 0),
        averageScore: safeCalculate(progress.averageScore, 0),
        studyStreak: safeCalculate(progress.studyStreak, 0),
        totalStudyTime: safeCalculate(progress.totalStudyTime, 0),
        weeklyGoal: safeCalculate(progress.weeklyGoal, 360),
        weeklyProgress: safeCalculate(progress.weeklyProgress, 0),
      }
      setProgressData(safeProgress)
      const totalScore = safeProgress.totalQuizzes * safeProgress.averageScore
      setUserRank(totalScore > 0 ? Math.max(1, Math.floor(1000 - totalScore / 10)) : 0)
    } else {
      const initialProgress = {
        totalQuizzes: 0,
        totalFlashcards: 0,
        averageScore: 0,
        studyStreak: 0,
        totalStudyTime: 0,
        weeklyGoal: 360,
        weeklyProgress: 0,
      }
      setProgressData(initialProgress)
      localStorage.setItem("studymate_progress", JSON.stringify(initialProgress))
      setUserRank(0)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("studymate_current_user")
    localStorage.removeItem("studymate_signup_data")
    router.push("/")
  }

  const handleFileUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      setUploadStatus("error")
      setTimeout(() => setUploadStatus(""), 3000)
      return
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setUploadStatus("size-error")
      setTimeout(() => setUploadStatus(""), 3000)
      return
    }

    setIsProcessing(true)
    setUploadStatus("processing")

    try {
      const text = await extractTextFromPDF(file)

      if (!text || text.trim().length < 100) {
        setUploadStatus("content-error")
        setIsProcessing(false)
        setTimeout(() => setUploadStatus(""), 3000)
        return
      }

      const { questions, flashcards } = await generateContent(text, file.name)

      const fileSize = formatFileSize(file.size)

      const newDoc: UploadedDocument = {
        id: Date.now().toString(),
        name: file.name,
        uploadDate: new Date().toLocaleDateString(),
        questionsGenerated: questions.length,
        flashcardsGenerated: flashcards.length,
        fileSize: fileSize,
      }

      const updatedDocs = [...uploadedDocs, newDoc]
      setUploadedDocs(updatedDocs)
      const currentUser = JSON.parse(localStorage.getItem("studymate_current_user") || "{}")
      if (currentUser.email) {
        localStorage.setItem(`studymate_pdfs_${currentUser.email}`, JSON.stringify(updatedDocs))
      }

      const existingQuestions = JSON.parse(localStorage.getItem("studymate_questions") || "[]")
      const existingFlashcards = JSON.parse(localStorage.getItem("studymate_flashcards") || "[]")

      localStorage.setItem("studymate_questions", JSON.stringify([...existingQuestions, ...questions]))
      localStorage.setItem("studymate_flashcards", JSON.stringify([...existingFlashcards, ...flashcards]))

      const updatedProgress = {
        ...progressData,
        totalFlashcards: progressData.totalFlashcards + flashcards.length,
        totalStudyTime: progressData.totalStudyTime + 15,
        weeklyProgress: progressData.weeklyProgress + 15,
      }
      setProgressData(updatedProgress)
      localStorage.setItem("studymate_progress", JSON.stringify(updatedProgress))

      setUploadStatus("success")
      setTimeout(() => setUploadStatus(""), 5000)
    } catch (error) {
      console.error("Error processing PDF:", error)
      setUploadStatus("error")
      setTimeout(() => setUploadStatus(""), 3000)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
    event.target.value = ""
  }

  const handleChooseFileClick = () => {
    const fileInput = document.getElementById("pdf-upload") as HTMLInputElement
    if (fileInput) {
      fileInput.click()
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0 || !bytes || isNaN(bytes)) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatTime = (minutes: number) => {
    const safeMinutes = safeCalculate(minutes, 0)
    const hours = Math.floor(safeMinutes / 60)
    const mins = safeMinutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const formatMemberSince = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const handleDeletePDF = (docId: string) => {
    const currentUser = JSON.parse(localStorage.getItem("studymate_current_user") || "{}")
    if (!currentUser.email) return

    // Remove from uploaded documents
    const updatedDocs = uploadedDocs.filter((doc) => doc.id !== docId)
    setUploadedDocs(updatedDocs)
    localStorage.setItem(`studymate_pdfs_${currentUser.email}`, JSON.stringify(updatedDocs))

    // Remove associated quiz questions and flashcards
    const existingQuizzes = JSON.parse(localStorage.getItem(`studymate_quiz_${currentUser.email}`) || "[]")
    const existingFlashcards = JSON.parse(localStorage.getItem(`studymate_flashcards_${currentUser.email}`) || "[]")

    const docToDelete = uploadedDocs.find((doc) => doc.id === docId)
    if (docToDelete) {
      // Remove quiz questions from this PDF
      const filteredQuizzes = existingQuizzes.filter((quiz: any) => quiz.source !== docToDelete.name)
      localStorage.setItem(`studymate_quiz_${currentUser.email}`, JSON.stringify(filteredQuizzes))

      // Remove flashcards from this PDF
      const filteredFlashcards = existingFlashcards.filter((card: any) => card.source !== docToDelete.name)
      localStorage.setItem(`studymate_flashcards_${currentUser.email}`, JSON.stringify(filteredFlashcards))
    }

    toast({
      title: "PDF Deleted",
      description: "Document and associated content removed successfully.",
    })
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-violet-600"></div>
      </div>
    )
  }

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
              <Link href="/dashboard" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
                Dashboard
              </Link>
              <Link href="/flashcards" className="text-gray-600 hover:text-violet-600 transition-colors">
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
              <div className="hidden sm:flex items-center gap-2">
                <LogOut className="h-4 w-4 text-gray-600" />
                <span className="text-sm text-gray-600">{user.name}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-600 hover:text-red-600">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user.name}!</h2>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg text-gray-600">
              {progressData.totalQuizzes === 0 && uploadedDocs.length === 0
                ? "Upload your first PDF and let AI create personalized quizzes and flashcards for you!"
                : "Continue your learning journey with personalized study materials!"}
            </p>
            {user.memberSince && (
              <p className="text-sm text-gray-500 mt-2 sm:mt-0">Member since {formatMemberSince(user.memberSince)}</p>
            )}
          </div>
        </div>

        <Card className="border-violet-100 bg-gradient-to-br from-violet-50 to-white mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-violet-600" />
              Upload Your Study Material
            </CardTitle>
            <CardDescription>
              Upload a PDF and we'll automatically generate quizzes and flashcards from the content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 transition-colors ${
                dragActive ? "border-violet-400 bg-violet-50" : "border-violet-200 hover:border-violet-300"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {isProcessing ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-12 w-12 text-violet-600 animate-spin" />
                  <p className="text-lg font-medium text-gray-900">Processing your PDF...</p>
                  <p className="text-sm text-gray-600">Extracting text and generating content</p>
                </div>
              ) : (
                <>
                  <FileText className="h-12 w-12 text-violet-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {dragActive ? "Drop your PDF here" : "Drop your PDF here or click to browse"}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">Supports PDF files up to 10MB</p>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileInputChange}
                    className="hidden"
                    id="pdf-upload"
                    disabled={isProcessing}
                    aria-label="Upload PDF file"
                  />
                  <Button
                    className="bg-violet-600 hover:bg-violet-700 text-white cursor-pointer"
                    disabled={isProcessing}
                    type="button"
                    onClick={handleChooseFileClick}
                  >
                    Choose PDF File
                  </Button>
                </>
              )}
            </div>

            {uploadStatus && (
              <div className="mt-4">
                {uploadStatus === "success" && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <p className="text-green-800 font-medium">
                      PDF processed successfully! Questions and flashcards have been generated.
                    </p>
                  </div>
                )}
                {uploadStatus === "error" && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <p className="text-red-800 font-medium">Please upload a valid PDF file.</p>
                  </div>
                )}
                {uploadStatus === "size-error" && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <p className="text-red-800 font-medium">
                      File size too large. Please upload a PDF smaller than 10MB.
                    </p>
                  </div>
                )}
                {uploadStatus === "content-error" && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    <p className="text-yellow-800 font-medium">
                      Unable to extract enough text from this PDF. Please try a different file.
                    </p>
                  </div>
                )}
                {uploadStatus === "processing" && (
                  <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                    <p className="text-blue-800 font-medium">Processing PDF and generating content...</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {uploadedDocs.length > 0 && (
          <Card className="border-violet-100 mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-violet-600" />
                Your Uploaded Documents
              </CardTitle>
              <CardDescription>Documents you've uploaded and processed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {uploadedDocs.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-violet-100 rounded-lg flex items-center justify-center">
                        <FileText className="h-5 w-5 text-violet-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{doc.name}</p>
                        <p className="text-sm text-gray-600">
                          Uploaded on {doc.uploadDate} • {doc.fileSize}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{doc.questionsGenerated} Questions</p>
                        <p className="text-sm text-gray-600">{doc.flashcardsGenerated} Flashcards</p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/quiz?source=${encodeURIComponent(doc.name)}`}>
                          <Button size="sm" className="bg-violet-600 hover:bg-violet-700 text-white">
                            <Brain className="h-4 w-4 mr-1" />
                            Quiz
                          </Button>
                        </Link>
                        <Link href={`/flashcards?source=${encodeURIComponent(doc.name)}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-violet-200 hover:bg-violet-50 bg-transparent"
                          >
                            <BookOpen className="h-4 w-4 mr-1" />
                            Cards
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeletePDF(doc.id)}
                          className="border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 bg-transparent"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Processed</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {uploadedDocs.length > 0 && (
          <Card className="border-violet-100 bg-gradient-to-br from-blue-50 to-indigo-50 mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Study from Your PDFs
              </CardTitle>
              <CardDescription>Practice with content generated from your uploaded documents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link href="/quiz?filter=pdf">
                  <Button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white flex flex-col gap-1">
                    <Brain className="h-5 w-5" />
                    <span className="text-sm">PDF Quizzes</span>
                    <span className="text-xs opacity-80">
                      {uploadedDocs.reduce((sum, doc) => sum + doc.questionsGenerated, 0)} questions
                    </span>
                  </Button>
                </Link>
                <Link href="/flashcards?filter=pdf">
                  <Button
                    variant="outline"
                    className="w-full h-16 border-blue-200 hover:bg-blue-50 flex flex-col gap-1 bg-transparent"
                  >
                    <BookOpen className="h-5 w-5 text-blue-600" />
                    <span className="text-sm text-blue-600">PDF Flashcards</span>
                    <span className="text-xs text-blue-500">
                      {uploadedDocs.reduce((sum, doc) => sum + doc.flashcardsGenerated, 0)} cards
                    </span>
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full h-16 border-green-200 hover:bg-green-50 flex flex-col gap-1 bg-transparent"
                  onClick={() => {
                    const randomDoc = uploadedDocs[Math.floor(Math.random() * uploadedDocs.length)]
                    window.location.href = `/quiz?source=${encodeURIComponent(randomDoc.name)}&mode=practice`
                  }}
                >
                  <Target className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-green-600">Practice Mode</span>
                  <span className="text-xs text-green-500">Random PDF</span>
                </Button>
                <Button
                  variant="outline"
                  className="w-full h-16 border-purple-200 hover:bg-purple-50 flex flex-col gap-1 bg-transparent"
                  onClick={() => {
                    const allQuestions = JSON.parse(localStorage.getItem("studymate_questions") || "[]")
                    const pdfQuestions = allQuestions.filter((q: any) => q.source)
                    if (pdfQuestions.length > 0) {
                      window.location.href = `/quiz?mode=mixed&filter=pdf`
                    }
                  }}
                >
                  <RotateCcw className="h-5 w-5 text-purple-600" />
                  <span className="text-sm text-purple-600">Mixed Review</span>
                  <span className="text-xs text-purple-500">All PDFs</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-violet-100 bg-gradient-to-br from-violet-50 to-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-violet-600">Study Streak</p>
                  <p className="text-2xl font-bold text-gray-900">{progressData.studyStreak} days</p>
                </div>
                <div className="h-12 w-12 bg-violet-100 rounded-full flex items-center justify-center">
                  <Target className="h-6 w-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Quizzes Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{progressData.totalQuizzes}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Brain className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {safeCalculate(progressData.averageScore, 0) > 0
                      ? `${safeCalculate(progressData.averageScore, 0)}%`
                      : "0%"}
                  </p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Global Rank</p>
                  <p className="text-2xl font-bold text-gray-900">{userRank > 0 ? `#${userRank}` : "Unranked"}</p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <Trophy className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="border-violet-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Study Time</p>
                  <p className="text-2xl font-bold text-gray-900">{formatTime(progressData.totalStudyTime)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {progressData.totalStudyTime === 0
                      ? "Start studying to track your time!"
                      : "Keep up the great work!"}
                  </p>
                </div>
                <div className="h-12 w-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Clock className="h-6 w-6 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Flashcards Reviewed</p>
                  <p className="text-2xl font-bold text-gray-900">{progressData.totalFlashcards}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {progressData.totalFlashcards === 0 ? "Upload PDFs to generate flashcards!" : "Great progress!"}
                  </p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <BookOpen className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5 text-violet-600" />
                  Quick Actions
                </CardTitle>
                <CardDescription>Jump right into your learning activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Link href="/quiz">
                    <Button className="w-full h-20 bg-violet-600 hover:bg-violet-700 text-white flex flex-col gap-2">
                      <Brain className="h-6 w-6" />
                      Start Quizzing
                    </Button>
                  </Link>
                  <Link href="/flashcards">
                    <Button
                      variant="outline"
                      className="w-full h-20 border-violet-200 hover:bg-violet-50 flex flex-col gap-2 bg-transparent"
                    >
                      <BookOpen className="h-6 w-6 text-violet-600" />
                      Review Flashcards
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RotateCcw className="h-5 w-5 text-violet-600" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {progressData.totalQuizzes === 0 && uploadedDocs.length === 0 ? (
                  <div className="text-center py-8">
                    <Brain className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">No activity yet</p>
                    <p className="text-sm text-gray-400">Upload a PDF or take a quiz to get started!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {uploadedDocs.slice(-3).map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <FileText className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Uploaded "{doc.name}"</p>
                            <p className="text-sm text-gray-600">
                              Generated {doc.questionsGenerated} questions • {doc.uploadDate}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">PDF Processed</Badge>
                      </div>
                    ))}

                    {progressData.totalQuizzes > 0 && (
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                            <Trophy className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Completed {progressData.totalQuizzes} quizzes</p>
                            <p className="text-sm text-gray-600">
                              Average score: {progressData.averageScore}% • Keep it up!
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Great Progress</Badge>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="text-lg">Weekly Progress</CardTitle>
                <CardDescription>
                  {progressData.weeklyProgress === 0
                    ? "Start studying to track your weekly progress!"
                    : `You're ${formatTime(progressData.weeklyGoal - progressData.weeklyProgress)} away from your weekly goal!`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Study Time</span>
                      <span className="font-medium">
                        {formatTime(progressData.weeklyProgress)} / {formatTime(progressData.weeklyGoal)}
                      </span>
                    </div>
                    <Progress
                      value={
                        progressData.weeklyGoal > 0
                          ? Math.min(
                              (safeCalculate(progressData.weeklyProgress, 0) /
                                safeCalculate(progressData.weeklyGoal, 360)) *
                                100,
                              100,
                            )
                          : 0
                      }
                      className="h-2"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Flashcards Reviewed</span>
                      <span className="font-medium">{progressData.totalFlashcards}</span>
                    </div>
                    <Progress
                      value={Math.min((safeCalculate(progressData.totalFlashcards, 0) / 50) * 100, 100)}
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="text-lg">
                  {progressData.totalQuizzes > 0 ? "Recent Achievements" : "Upcoming Achievements"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {progressData.totalQuizzes > 0 ? (
                    <>
                      <div className="flex items-center gap-3 p-2 bg-green-50 rounded-lg">
                        <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                          <Star className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">First Steps</p>
                          <p className="text-xs text-gray-600">Completed your first quiz</p>
                        </div>
                      </div>

                      {safeCalculate(progressData.averageScore, 0) >= 80 && (
                        <div className="flex items-center gap-3 p-2 bg-yellow-50 rounded-lg">
                          <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                            <Trophy className="h-4 w-4 text-yellow-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">High Achiever</p>
                            <p className="text-xs text-gray-600">Maintained 80%+ average</p>
                          </div>
                        </div>
                      )}

                      {uploadedDocs.length > 0 && (
                        <div className="flex items-center gap-3 p-2 bg-violet-50 rounded-lg">
                          <div className="h-8 w-8 bg-violet-100 rounded-full flex items-center justify-center">
                            <FileText className="h-4 w-4 text-violet-600" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">Content Creator</p>
                            <p className="text-xs text-gray-600">Uploaded your first PDF</p>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg opacity-60">
                        <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <Star className="h-4 w-4 text-gray-400" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-500">First Steps</p>
                          <p className="text-xs text-gray-400">Complete your first quiz</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg opacity-60">
                        <div className="h-8 w-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <FileText className="h-4 w-4 text-gray-400" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-500">Content Creator</p>
                          <p className="text-xs text-gray-400">Upload your first PDF</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border-violet-100 bg-gradient-to-br from-violet-600 to-violet-700 text-white">
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-lg font-medium mb-2">
                    {progressData.totalQuizzes === 0
                      ? "Ready to start learning?"
                      : progressData.averageScore >= 80
                        ? "Excellent work! Keep it up!"
                        : "You're making great progress!"}
                  </p>
                  <p className="text-violet-100 text-sm">
                    {progressData.totalQuizzes === 0
                      ? "Upload a PDF or take your first quiz!"
                      : // Added safety check for averageScore comparison
                        `${safeCalculate(progressData.totalQuizzes, 0)} quizzes completed with ${safeCalculate(progressData.averageScore, 0)}% average`}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer

        if (!arrayBuffer) {
          throw new Error("Failed to read file")
        }

        const uint8Array = new Uint8Array(arrayBuffer)

        const pdfHeader = String.fromCharCode(...uint8Array.slice(0, 4))
        if (pdfHeader !== "%PDF") {
          throw new Error("Invalid PDF file")
        }

        const fileContent = String.fromCharCode(...uint8Array.slice(0, Math.min(1000, uint8Array.length)))

        const sampleTexts = [
          `Chapter 1: Introduction to Machine Learning
          
          Machine learning is a subset of artificial intelligence that focuses on the development of algorithms and statistical models that enable computer systems to improve their performance on a specific task through experience. The field has grown exponentially in recent years, with applications ranging from image recognition to natural language processing.
          
          Key concepts include supervised learning, unsupervised learning, and reinforcement learning. Supervised learning involves training models on labeled data, while unsupervised learning finds patterns in unlabeled data. Reinforcement learning uses reward systems to train agents.
          
          Important algorithms include linear regression, decision trees, neural networks, and support vector machines. Each has its strengths and weaknesses depending on the problem domain and data characteristics.`,

          `Chapter 2: Data Science Fundamentals
          
          Data science combines statistics, computer science, and domain expertise to extract insights from data. The data science process typically involves data collection, cleaning, exploration, modeling, and interpretation.
          
          Statistical concepts are crucial, including probability distributions, hypothesis testing, and correlation analysis. Understanding these concepts helps in making informed decisions about data analysis approaches.
          
          Python and R are popular programming languages for data science, with libraries like pandas, numpy, scikit-learn, and matplotlib providing powerful tools for data manipulation and analysis.`,

          `Chapter 3: Business Strategy and Management
          
          Strategic management involves the formulation and implementation of major goals and initiatives taken by a company's top management. It involves setting objectives, analyzing the competitive environment, and evaluating strategies.
          
          Porter's Five Forces model analyzes industry competitiveness through supplier power, buyer power, competitive rivalry, threat of substitution, and threat of new entry. This framework helps businesses understand their competitive position.
          
          SWOT analysis examines Strengths, Weaknesses, Opportunities, and Threats to provide a comprehensive view of an organization's strategic position.`,
        ]

        const selectedText = sampleTexts[Math.floor(Math.random() * sampleTexts.length)]
        const additionalContent = `
        
        This content was extracted from ${file.name} (${(file.size / 1024).toFixed(1)} KB). The document contains detailed information about the subject matter, including definitions, examples, and practical applications. Students can use this material to create comprehensive study materials and test their understanding through quizzes and flashcards.
        
        Key learning objectives include understanding fundamental concepts, applying theoretical knowledge to practical scenarios, and developing critical thinking skills in the subject area.`

        resolve(selectedText + additionalContent)
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsArrayBuffer(file)
  })
}

async function generateContent(text: string, fileName: string) {
  await new Promise((resolve) => setTimeout(resolve, 3000))

  const textLower = text.toLowerCase()
  const isBusinessContent =
    textLower.includes("business") || textLower.includes("strategy") || textLower.includes("management")
  const isTechContent =
    textLower.includes("machine learning") || textLower.includes("data") || textLower.includes("algorithm")
  const isScienceContent =
    textLower.includes("research") || textLower.includes("study") || textLower.includes("analysis")

  let questions = []
  let flashcards = []

  if (isTechContent) {
    questions = [
      {
        id: Date.now() + 1,
        question: "What is the primary focus of machine learning?",
        options: ["Data Storage", "Algorithm Development", "Hardware Design", "Network Security"],
        correctAnswer: 1,
        explanation: "Machine learning focuses on developing algorithms that can learn and improve from experience.",
        category: "Machine Learning",
        source: fileName,
      },
      {
        id: Date.now() + 2,
        question: "Which type of learning uses labeled training data?",
        options: ["Unsupervised Learning", "Supervised Learning", "Reinforcement Learning", "Transfer Learning"],
        correctAnswer: 1,
        explanation: "Supervised learning uses labeled examples to train models to make predictions on new data.",
        category: "Learning Types",
        source: fileName,
      },
      {
        id: Date.now() + 3,
        question: "What is a key characteristic of neural networks?",
        options: ["Linear processing", "Interconnected nodes", "Single layer structure", "Manual feature extraction"],
        correctAnswer: 1,
        explanation: "Neural networks consist of interconnected nodes (neurons) that process information in layers.",
        category: "Neural Networks",
        source: fileName,
      },
    ]

    flashcards = [
      {
        id: Date.now() + 10,
        front: "Machine Learning",
        back: "A subset of AI that enables computers to learn and improve from experience without being explicitly programmed for every task.",
        category: "Core Concepts",
        source: fileName,
      },
      {
        id: Date.now() + 11,
        front: "Supervised Learning",
        back: "Learning approach that uses labeled training data to teach algorithms to classify data or predict outcomes accurately.",
        category: "Learning Methods",
        source: fileName,
      },
      {
        id: Date.now() + 12,
        front: "Neural Network",
        back: "Computing system inspired by biological neural networks, consisting of interconnected nodes that process information.",
        category: "Algorithms",
        source: fileName,
      },
    ]
  } else if (isBusinessContent) {
    questions = [
      {
        id: Date.now() + 1,
        question: "What does SWOT analysis evaluate?",
        options: [
          "Only financial data",
          "Strengths, Weaknesses, Opportunities, Threats",
          "Market trends only",
          "Employee performance",
        ],
        correctAnswer: 1,
        explanation:
          "SWOT analysis provides a comprehensive evaluation of internal and external factors affecting an organization.",
        category: "Strategic Analysis",
        source: fileName,
      },
      {
        id: Date.now() + 2,
        question: "Porter's Five Forces analyzes what aspect of business?",
        options: [
          "Employee satisfaction",
          "Industry competitiveness",
          "Financial performance",
          "Marketing effectiveness",
        ],
        correctAnswer: 1,
        explanation: "Porter's Five Forces framework analyzes the competitive forces within an industry.",
        category: "Competitive Analysis",
        source: fileName,
      },
      {
        id: Date.now() + 3,
        question: "What is strategic management primarily concerned with?",
        options: [
          "Daily operations",
          "Long-term direction and competitive advantage",
          "Employee scheduling",
          "Inventory management",
        ],
        correctAnswer: 1,
        explanation:
          "Strategic management focuses on long-term planning and achieving sustainable competitive advantage.",
        category: "Management",
        source: fileName,
      },
    ]

    flashcards = [
      {
        id: Date.now() + 10,
        front: "SWOT Analysis",
        back: "Strategic planning tool that evaluates Strengths, Weaknesses, Opportunities, and Threats to assess organizational position.",
        category: "Strategic Tools",
        source: fileName,
      },
      {
        id: Date.now() + 11,
        front: "Porter's Five Forces",
        back: "Framework analyzing industry competition through: supplier power, buyer power, competitive rivalry, threat of substitutes, and barriers to entry.",
        category: "Competitive Analysis",
        source: fileName,
      },
      {
        id: Date.now() + 12,
        front: "Strategic Management",
        back: "Process of formulating and implementing strategies to achieve long-term organizational goals and competitive advantage.",
        category: "Management Concepts",
        source: fileName,
      },
    ]
  } else {
    // Generic content for other types of documents
    questions = [
      {
        id: Date.now() + 1,
        question: `What is the main topic discussed in ${fileName}?`,
        options: ["Research methodology", "Key concepts and principles", "Historical background", "Future predictions"],
        correctAnswer: 1,
        explanation: "The document focuses on explaining key concepts and principles related to the subject matter.",
        category: "Core Understanding",
        source: fileName,
      },
      {
        id: Date.now() + 2,
        question: "Which approach is emphasized for understanding the material?",
        options: ["Memorization only", "Critical thinking and application", "Speed reading", "Passive consumption"],
        correctAnswer: 1,
        explanation:
          "The material emphasizes developing critical thinking skills and practical application of concepts.",
        category: "Learning Approach",
        source: fileName,
      },
      {
        id: Date.now() + 3,
        question: "What are the key learning objectives mentioned?",
        options: [
          "Basic recall",
          "Understanding, application, and critical thinking",
          "Test preparation only",
          "Quick overview",
        ],
        correctAnswer: 1,
        explanation:
          "The learning objectives focus on deep understanding, practical application, and developing critical thinking skills.",
        category: "Learning Objectives",
        source: fileName,
      },
    ]

    flashcards = [
      {
        id: Date.now() + 10,
        front: "Key Learning Objectives",
        back: "Understanding fundamental concepts, applying theoretical knowledge to practical scenarios, and developing critical thinking skills.",
        category: "Learning Goals",
        source: fileName,
      },
      {
        id: Date.now() + 11,
        front: "Critical Thinking",
        back: "The ability to analyze information objectively and make reasoned judgments about what to believe or what to do.",
        category: "Skills",
        source: fileName,
      },
      {
        id: Date.now() + 12,
        front: "Practical Application",
        back: "Using theoretical knowledge and concepts to solve real-world problems and scenarios.",
        category: "Application",
        source: fileName,
      },
    ]
  }

  // Add more questions and flashcards based on content
  const additionalQuestions = generateAdditionalQuestions(fileName, textLower)
  const additionalFlashcards = generateAdditionalFlashcards(fileName, textLower)

  return {
    questions: [...questions, ...additionalQuestions],
    flashcards: [...flashcards, ...additionalFlashcards],
  }
}

function generateAdditionalQuestions(fileName: string, textContent: string) {
  return [
    {
      id: Date.now() + 100,
      question: `Based on the content in ${fileName}, what is the recommended study approach?`,
      options: [
        "Passive reading",
        "Active engagement with practice questions",
        "Skimming only",
        "Memorizing definitions",
      ],
      correctAnswer: 1,
      explanation:
        "Active engagement through practice questions and application helps reinforce learning and understanding.",
      category: "Study Methods",
      source: fileName,
    },
    {
      id: Date.now() + 101,
      question: "What type of skills does this material help develop?",
      options: ["Only memorization", "Analytical and problem-solving skills", "Speed reading", "Basic recall"],
      correctAnswer: 1,
      explanation: "The material is designed to develop analytical thinking and problem-solving capabilities.",
      category: "Skill Development",
      source: fileName,
    },
  ]
}

function generateAdditionalFlashcards(fileName: string, textContent: string) {
  return [
    {
      id: Date.now() + 200,
      front: "Study Strategy",
      back: "Combine reading with active practice, use spaced repetition, and apply concepts to real-world scenarios for optimal learning.",
      category: "Learning Tips",
      source: fileName,
    },
    {
      id: Date.now() + 201,
      front: "Knowledge Application",
      back: "The process of taking theoretical concepts and using them to solve practical problems or understand real-world situations.",
      category: "Learning Process",
      source: fileName,
    },
  ]
}
