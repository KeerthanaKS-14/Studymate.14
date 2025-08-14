"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  Home,
  LogOut,
  Trophy,
  Target,
  TrendingUp,
  Calendar,
  Clock,
  Award,
  BarChart3,
  Users,
  Flame,
  BookOpen,
} from "lucide-react"

interface ProgressData {
  totalQuizzes: number
  totalFlashcards: number
  averageScore: number
  studyStreak: number
  totalStudyTime: number
  weeklyGoal: number
  weeklyProgress: number
  subjectProgress: { subject: string; score: number; quizzes: number }[]
  recentScores: number[]
  achievements: { id: string; name: string; description: string; earned: boolean; date?: string }[]
  weeklyActivity: { day: string; minutes: number }[]
}

interface LeaderboardEntry {
  rank: number
  name: string
  score: number
  quizzes: number
  isCurrentUser?: boolean
}

const getUserProgress = (): ProgressData => {
  const savedProgress = localStorage.getItem("studymate_progress")
  if (savedProgress) {
    try {
      const parsed = JSON.parse(savedProgress)
      return {
        totalQuizzes: parsed.totalQuizzes || 0,
        totalFlashcards: parsed.totalFlashcards || 0,
        averageScore: parsed.averageScore || 0,
        studyStreak: parsed.studyStreak || 0,
        totalStudyTime: parsed.totalStudyTime || 0,
        weeklyGoal: parsed.weeklyGoal || 360,
        weeklyProgress: parsed.weeklyProgress || 0,
        subjectProgress: parsed.subjectProgress || [],
        recentScores: parsed.recentScores || [],
        achievements: parsed.achievements || [
          { id: "1", name: "First Steps", description: "Complete your first quiz", earned: false },
          { id: "2", name: "Quick Learner", description: "Complete 5 quizzes in one day", earned: false },
          { id: "3", name: "Perfect Score", description: "Score 100% on any quiz", earned: false },
          { id: "4", name: "Consistent", description: "Maintain a 7-day study streak", earned: false },
          { id: "5", name: "Scholar", description: "Complete 50 quizzes", earned: false },
          { id: "6", name: "Master", description: "Achieve 95% average score", earned: false },
        ],
        weeklyActivity: parsed.weeklyActivity || [
          { day: "Mon", minutes: 0 },
          { day: "Tue", minutes: 0 },
          { day: "Wed", minutes: 0 },
          { day: "Thu", minutes: 0 },
          { day: "Fri", minutes: 0 },
          { day: "Sat", minutes: 0 },
          { day: "Sun", minutes: 0 },
        ],
      }
    } catch (error) {
      console.error("Error parsing progress data:", error)
    }
  }

  // Default progress for new users - all zeros
  return {
    totalQuizzes: 0,
    totalFlashcards: 0,
    averageScore: 0,
    studyStreak: 0,
    totalStudyTime: 0,
    weeklyGoal: 360, // 6 hours per week
    weeklyProgress: 0,
    subjectProgress: [],
    recentScores: [],
    achievements: [
      { id: "1", name: "First Steps", description: "Complete your first quiz", earned: false },
      { id: "2", name: "Quick Learner", description: "Complete 5 quizzes in one day", earned: false },
      { id: "3", name: "Perfect Score", description: "Score 100% on any quiz", earned: false },
      { id: "4", name: "Consistent", description: "Maintain a 7-day study streak", earned: false },
      { id: "5", name: "Scholar", description: "Complete 50 quizzes", earned: false },
      { id: "6", name: "Master", description: "Achieve 95% average score", earned: false },
    ],
    weeklyActivity: [
      { day: "Mon", minutes: 0 },
      { day: "Tue", minutes: 0 },
      { day: "Wed", minutes: 0 },
      { day: "Thu", minutes: 0 },
      { day: "Fri", minutes: 0 },
      { day: "Sat", minutes: 0 },
      { day: "Sun", minutes: 0 },
    ],
  }
}

export default function ProgressPage() {
  const [user, setUser] = useState<any>(null)
  const [progressData, setProgressData] = useState<ProgressData>(getUserProgress())
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("studymate_user")
    if (!userData) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(userData))

    setProgressData(getUserProgress())
  }, [router])

  const updatedLeaderboard = mockLeaderboard
    .map((entry) =>
      entry.isCurrentUser
        ? {
            ...entry,
            score: progressData.totalQuizzes * 100 + progressData.averageScore,
            quizzes: progressData.totalQuizzes,
          }
        : entry,
    )
    .sort((a, b) => b.score - a.score)
    .map((entry, index) => ({ ...entry, rank: index + 1 }))

  const handleLogout = () => {
    localStorage.removeItem("studymate_user")
    router.push("/")
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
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
              <Link href="/quiz" className="text-gray-600 hover:text-violet-600 transition-colors">
                Quizzes
              </Link>
              <Link href="/progress" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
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
        {/* Header Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Your Learning Progress</h2>
          <p className="text-lg text-gray-600">
            {progressData.totalQuizzes === 0 && progressData.totalFlashcards === 0
              ? "Start your learning journey today!"
              : "Track your achievements and see how you're improving"}
          </p>
        </div>

        {progressData.totalQuizzes === 0 && progressData.totalFlashcards === 0 && (
          <Card className="border-violet-200 bg-gradient-to-r from-violet-50 to-blue-50 mb-8">
            <CardContent className="p-6 text-center">
              <Brain className="h-12 w-12 text-violet-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">Welcome to StudyMate!</h3>
              <p className="text-gray-600 mb-4">
                Upload your first PDF or try our sample quizzes to start building your learning progress.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href="/dashboard">
                  <Button className="bg-violet-600 hover:bg-violet-700">Upload PDF</Button>
                </Link>
                <Link href="/quiz">
                  <Button
                    variant="outline"
                    className="border-violet-600 text-violet-600 hover:bg-violet-50 bg-transparent"
                  >
                    Try Sample Quiz
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-violet-100 bg-gradient-to-br from-violet-50 to-white">
            <CardContent className="p-6 text-center">
              <div className="h-12 w-12 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Flame className="h-6 w-6 text-violet-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{progressData.studyStreak}</div>
              <div className="text-sm text-gray-600">Day Streak</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6 text-center">
              <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Brain className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{progressData.totalQuizzes}</div>
              <div className="text-sm text-gray-600">Quizzes</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6 text-center">
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {progressData.averageScore > 0 ? `${progressData.averageScore}%` : "0%"}
              </div>
              <div className="text-sm text-gray-600">Avg Score</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-6 text-center">
              <div className="h-12 w-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{formatTime(progressData.totalStudyTime)}</div>
              <div className="text-sm text-gray-600">Total Time</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-violet-100">
            <TabsTrigger value="overview" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="subjects" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
              Subjects
            </TabsTrigger>
            <TabsTrigger
              value="achievements"
              className="data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            >
              Achievements
            </TabsTrigger>
            <TabsTrigger
              value="leaderboard"
              className="data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            >
              Leaderboard
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Weekly Goal */}
              <Card className="border-violet-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-violet-600" />
                    Weekly Goal
                  </CardTitle>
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
                      <Progress value={(progressData.weeklyProgress / progressData.weeklyGoal) * 100} className="h-3" />
                    </div>
                    <p className="text-sm text-gray-600">
                      {progressData.weeklyProgress === 0
                        ? "Start studying to track your weekly progress!"
                        : `You're ${formatTime(progressData.weeklyGoal - progressData.weeklyProgress)} away from your weekly goal!`}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Performance */}
              <Card className="border-violet-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-violet-600" />
                    Recent Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {progressData.recentScores && progressData.recentScores.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Last {progressData.recentScores.length} quizzes</span>
                        <span className="text-sm font-medium">
                          Avg:{" "}
                          {Math.round(
                            progressData.recentScores.reduce((a, b) => a + b, 0) / progressData.recentScores.length,
                          )}
                          %
                        </span>
                      </div>
                      <div className="flex gap-1 h-20 items-end">
                        {progressData.recentScores.map((score, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <div
                              className="w-full bg-violet-600 rounded-t"
                              style={{ height: `${(score / 100) * 60}px` }}
                            ></div>
                            <span className="text-xs text-gray-500 mt-1">{score}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No quiz data yet</p>
                      <p className="text-sm text-gray-400">Complete your first quiz to see performance charts</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Weekly Activity */}
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-violet-600" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-2">
                  {progressData.weeklyActivity.map((day, index) => (
                    <div key={index} className="text-center">
                      <div className="text-sm font-medium text-gray-600 mb-2">{day.day}</div>
                      <div className="h-20 flex items-end justify-center">
                        <div
                          className={`w-8 rounded-t ${
                            day.minutes > 0 ? "bg-violet-600" : "bg-gray-200"
                          } transition-all hover:opacity-80`}
                          style={{ height: `${Math.max((day.minutes / 80) * 60, 4)}px` }}
                        ></div>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{day.minutes}m</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subjects Tab */}
          <TabsContent value="subjects" className="space-y-6">
            {progressData.subjectProgress && progressData.subjectProgress.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {progressData.subjectProgress.map((subject, index) => (
                  <Card key={index} className="border-violet-100">
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-violet-600" />
                          {subject.subject}
                        </span>
                        <Badge className="bg-violet-100 text-violet-700 hover:bg-violet-100">
                          {subject.quizzes} quizzes
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">Average Score</span>
                            <span className="font-medium">{subject.score}%</span>
                          </div>
                          <Progress value={subject.score} className="h-3" />
                        </div>
                        <div className="text-sm text-gray-600">
                          {subject.score >= 90
                            ? "Excellent mastery!"
                            : subject.score >= 80
                              ? "Good understanding"
                              : "Keep practicing"}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-violet-100">
                <CardContent className="p-12 text-center">
                  <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Subject Data Yet</h3>
                  <p className="text-gray-500 mb-6">Complete quizzes to see your subject-wise progress</p>
                  <Link href="/quiz">
                    <Button className="bg-violet-600 hover:bg-violet-700">Start Your First Quiz</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {progressData.achievements &&
                progressData.achievements.map((achievement) => (
                  <Card
                    key={achievement.id}
                    className={`border-2 transition-all ${
                      achievement.earned
                        ? "border-yellow-200 bg-gradient-to-br from-yellow-50 to-white"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <CardContent className="p-6 text-center">
                      <div
                        className={`h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                          achievement.earned ? "bg-yellow-100" : "bg-gray-200"
                        }`}
                      >
                        {achievement.earned ? (
                          <Award className="h-8 w-8 text-yellow-600" />
                        ) : (
                          <Award className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <h3 className={`font-bold mb-2 ${achievement.earned ? "text-gray-900" : "text-gray-500"}`}>
                        {achievement.name}
                      </h3>
                      <p className={`text-sm mb-3 ${achievement.earned ? "text-gray-600" : "text-gray-400"}`}>
                        {achievement.description}
                      </p>
                      {achievement.earned && achievement.date && (
                        <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100">
                          Earned {new Date(achievement.date).toLocaleDateString()}
                        </Badge>
                      )}
                      {!achievement.earned && (
                        <Badge variant="outline" className="border-gray-300 text-gray-500">
                          Not earned yet
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-violet-600" />
                  Global Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {updatedLeaderboard.map((entry, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                        entry.isCurrentUser
                          ? "border-violet-200 bg-violet-50"
                          : "border-gray-100 hover:border-violet-100 hover:bg-violet-50"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            entry.rank === 1
                              ? "bg-yellow-100 text-yellow-700"
                              : entry.rank === 2
                                ? "bg-gray-100 text-gray-700"
                                : entry.rank === 3
                                  ? "bg-orange-100 text-orange-700"
                                  : entry.isCurrentUser
                                    ? "bg-violet-100 text-violet-700"
                                    : "bg-gray-50 text-gray-600"
                          }`}
                        >
                          {entry.rank <= 3 ? <Trophy className="h-4 w-4" /> : entry.rank}
                        </div>
                        <div>
                          <p className={`font-medium ${entry.isCurrentUser ? "text-violet-900" : "text-gray-900"}`}>
                            {entry.name}
                          </p>
                          <p className="text-sm text-gray-600">{entry.quizzes} quizzes completed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${entry.isCurrentUser ? "text-violet-600" : "text-gray-900"}`}>
                          {entry.score.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">points</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

const mockLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: "Alex Chen", score: 2450, quizzes: 45 },
  { rank: 2, name: "Sarah Johnson", score: 2380, quizzes: 42 },
  { rank: 3, name: "Mike Rodriguez", score: 2250, quizzes: 38 },
  { rank: 4, name: "You", score: 0, quizzes: 0, isCurrentUser: true },
  { rank: 5, name: "Emma Wilson", score: 1980, quizzes: 35 },
]
