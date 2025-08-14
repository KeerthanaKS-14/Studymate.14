"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Brain, Home, LogOut, User, Bell, Shield, Target, Eye, EyeOff, Save, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface UserProfile {
  name: string
  email: string
  bio: string
  joinDate: string
  studyGoal: number // minutes per week
  preferredDifficulty: "easy" | "medium" | "hard" | "mixed"
  favoriteSubjects: string[]
  notifications: {
    dailyReminders: boolean
    weeklyProgress: boolean
    achievements: boolean
    leaderboard: boolean
  }
  privacy: {
    showInLeaderboard: boolean
    shareProgress: boolean
    profileVisibility: "public" | "private"
  }
  stats: {
    totalQuizzes: number
    totalStudyTime: number
    averageScore: number
    rank: number
  }
}

const mockUserProfile: UserProfile = {
  name: "Alex Johnson",
  email: "alex.johnson@email.com",
  bio: "Passionate learner exploring various subjects through StudyMate. Love challenging myself with quizzes!",
  joinDate: "2024-01-01",
  studyGoal: 360, // 6 hours per week
  preferredDifficulty: "mixed",
  favoriteSubjects: ["Mathematics", "Science", "Geography"],
  notifications: {
    dailyReminders: true,
    weeklyProgress: true,
    achievements: true,
    leaderboard: false,
  },
  privacy: {
    showInLeaderboard: true,
    shareProgress: true,
    profileVisibility: "public",
  },
  stats: {
    totalQuizzes: 23,
    totalStudyTime: 750,
    averageScore: 87,
    rank: 4,
  },
}

const availableSubjects = ["Mathematics", "Science", "Geography", "Literature", "History", "Physics", "Biology"]

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<UserProfile>(mockUserProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  })
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const userData = localStorage.getItem("studymate_user")
    if (!userData) {
      router.push("/login")
      return
    }
    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)

    const progressData = localStorage.getItem("studymate_progress")
    const userProgress = progressData
      ? JSON.parse(progressData)
      : {
          totalQuizzes: 0,
          totalStudyTime: 0,
          averageScore: 0,
          weeklyGoal: 360,
          currentStreak: 0,
          longestStreak: 0,
          subjectProgress: {},
          recentActivity: [],
          achievements: [],
          weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
          rank: 0,
        }

    // Calculate rank based on total score (0 means unranked)
    const totalScore = userProgress.totalQuizzes * userProgress.averageScore
    const userRank = totalScore > 0 ? Math.max(1, Math.floor(totalScore / 100)) : 0

    setProfile((prev) => ({
      ...prev,
      name: parsedUser.name,
      email: parsedUser.email,
      joinDate: parsedUser.joinDate || new Date().toISOString().split("T")[0], // Use actual join date
      stats: {
        totalQuizzes: userProgress.totalQuizzes,
        totalStudyTime: userProgress.totalStudyTime,
        averageScore: userProgress.averageScore,
        rank: userRank,
      },
    }))
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("studymate_user")
    router.push("/")
  }

  const handleSaveProfile = () => {
    // Update localStorage with new profile data
    const updatedUser = { ...user, name: profile.name, email: profile.email }
    localStorage.setItem("studymate_user", JSON.stringify(updatedUser))
    setUser(updatedUser)
    setIsEditing(false)

    toast({
      title: "Profile Updated",
      description: "Your profile has been successfully updated.",
    })
  }

  const handlePasswordChange = () => {
    if (!passwords.current || !passwords.new || !passwords.confirm) {
      toast({
        title: "Missing Information",
        description: "Please fill in all password fields.",
        variant: "destructive",
      })
      return
    }

    if (passwords.new !== passwords.confirm) {
      toast({
        title: "Password Mismatch",
        description: "New passwords do not match.",
        variant: "destructive",
      })
      return
    }

    if (passwords.new.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      })
      return
    }

    // Reset password fields
    setPasswords({ current: "", new: "", confirm: "" })

    toast({
      title: "Password Updated",
      description: "Your password has been successfully changed.",
    })
  }

  const handleSubjectToggle = (subject: string) => {
    setProfile((prev) => ({
      ...prev,
      favoriteSubjects: prev.favoriteSubjects.includes(subject)
        ? prev.favoriteSubjects.filter((s) => s !== subject)
        : [...prev.favoriteSubjects, subject],
    }))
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
              <Link href="/progress" className="text-gray-600 hover:text-violet-600 transition-colors">
                Progress
              </Link>
              <Link href="/profile" className="text-violet-600 font-medium border-b-2 border-violet-600 pb-1">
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
          <div className="h-24 w-24 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-12 w-12 text-violet-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{profile.name}</h2>
          <p className="text-lg text-gray-600">
            Member since{" "}
            {new Date(profile.joinDate).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-violet-100">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-violet-600">{profile.stats.totalQuizzes}</div>
              <div className="text-sm text-gray-600">Quizzes</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {profile.stats.totalQuizzes > 0 ? `${Math.round(profile.stats.averageScore)}%` : "0%"}
              </div>
              <div className="text-sm text-gray-600">Avg Score</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {profile.stats.rank > 0 ? `#${profile.stats.rank}` : "Unranked"}
              </div>
              <div className="text-sm text-gray-600">Rank</div>
            </CardContent>
          </Card>

          <Card className="border-violet-100">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{formatTime(profile.stats.totalStudyTime)}</div>
              <div className="text-sm text-gray-600">Study Time</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border border-violet-100">
            <TabsTrigger value="profile" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
              Profile
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
              Settings
            </TabsTrigger>
            <TabsTrigger
              value="preferences"
              className="data-[state=active]:bg-violet-600 data-[state=active]:text-white"
            >
              Preferences
            </TabsTrigger>
            <TabsTrigger value="privacy" className="data-[state=active]:bg-violet-600 data-[state=active]:text-white">
              Privacy
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-violet-600" />
                    Profile Information
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(!isEditing)}
                    className="border-violet-200 text-violet-600 hover:bg-violet-50 bg-transparent"
                  >
                    {isEditing ? "Cancel" : "Edit"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={profile.name}
                      onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))}
                      disabled={!isEditing}
                      className="border-gray-300 focus:border-violet-500 focus:ring-violet-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile((prev) => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                      className="border-gray-300 focus:border-violet-500 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
                    disabled={!isEditing}
                    className="border-gray-300 focus:border-violet-500 focus:ring-violet-500"
                    rows={3}
                  />
                </div>

                {isEditing && (
                  <div className="flex gap-2">
                    <Button onClick={handleSaveProfile} className="bg-violet-600 hover:bg-violet-700 text-white">
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Change Password */}
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-violet-600" />
                  Change Password
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwords.current}
                      onChange={(e) => setPasswords((prev) => ({ ...prev, current: e.target.value }))}
                      className="border-gray-300 focus:border-violet-500 focus:ring-violet-500 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <div className="relative">
                      <Input
                        id="newPassword"
                        type={showNewPassword ? "text" : "password"}
                        value={passwords.new}
                        onChange={(e) => setPasswords((prev) => ({ ...prev, new: e.target.value }))}
                        className="border-gray-300 focus:border-violet-500 focus:ring-violet-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwords.confirm}
                      onChange={(e) => setPasswords((prev) => ({ ...prev, confirm: e.target.value }))}
                      className="border-gray-300 focus:border-violet-500 focus:ring-violet-500"
                    />
                  </div>
                </div>

                <Button onClick={handlePasswordChange} className="bg-violet-600 hover:bg-violet-700 text-white">
                  Update Password
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-violet-600" />
                  Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Daily Study Reminders</p>
                    <p className="text-sm text-gray-600">Get reminded to study every day</p>
                  </div>
                  <Switch
                    checked={profile.notifications.dailyReminders}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, dailyReminders: checked },
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Weekly Progress Reports</p>
                    <p className="text-sm text-gray-600">Receive weekly summaries of your progress</p>
                  </div>
                  <Switch
                    checked={profile.notifications.weeklyProgress}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, weeklyProgress: checked },
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Achievement Notifications</p>
                    <p className="text-sm text-gray-600">Get notified when you earn new badges</p>
                  </div>
                  <Switch
                    checked={profile.notifications.achievements}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, achievements: checked },
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Leaderboard Updates</p>
                    <p className="text-sm text-gray-600">Notifications about leaderboard changes</p>
                  </div>
                  <Switch
                    checked={profile.notifications.leaderboard}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        notifications: { ...prev.notifications, leaderboard: checked },
                      }))
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-violet-600" />
                  Study Goals & Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="studyGoal">Weekly Study Goal (minutes)</Label>
                  <Input
                    id="studyGoal"
                    type="number"
                    value={profile.studyGoal}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, studyGoal: Number.parseInt(e.target.value) || 0 }))
                    }
                    className="border-gray-300 focus:border-violet-500 focus:ring-violet-500"
                  />
                  <p className="text-sm text-gray-600">Current goal: {formatTime(profile.studyGoal)} per week</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">Preferred Difficulty</Label>
                  <Select
                    value={profile.preferredDifficulty}
                    onValueChange={(value: "easy" | "medium" | "hard" | "mixed") =>
                      setProfile((prev) => ({ ...prev, preferredDifficulty: value }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-violet-500 focus:ring-violet-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Favorite Subjects</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableSubjects.map((subject) => (
                      <button
                        key={subject}
                        onClick={() => handleSubjectToggle(subject)}
                        className={`p-2 rounded-lg border-2 text-sm transition-all ${
                          profile.favoriteSubjects.includes(subject)
                            ? "border-violet-500 bg-violet-50 text-violet-700"
                            : "border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                        }`}
                      >
                        {subject}
                      </button>
                    ))}
                  </div>
                  <p className="text-sm text-gray-600">
                    Selected: {profile.favoriteSubjects.length} subject
                    {profile.favoriteSubjects.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="border-violet-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-violet-600" />
                  Privacy Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Show in Leaderboard</p>
                    <p className="text-sm text-gray-600">Allow others to see your ranking</p>
                  </div>
                  <Switch
                    checked={profile.privacy.showInLeaderboard}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        privacy: { ...prev.privacy, showInLeaderboard: checked },
                      }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Share Progress</p>
                    <p className="text-sm text-gray-600">Allow others to see your study progress</p>
                  </div>
                  <Switch
                    checked={profile.privacy.shareProgress}
                    onCheckedChange={(checked) =>
                      setProfile((prev) => ({
                        ...prev,
                        privacy: { ...prev.privacy, shareProgress: checked },
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profileVisibility">Profile Visibility</Label>
                  <Select
                    value={profile.privacy.profileVisibility}
                    onValueChange={(value: "public" | "private") =>
                      setProfile((prev) => ({
                        ...prev,
                        privacy: { ...prev.privacy, profileVisibility: value },
                      }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-violet-500 focus:ring-violet-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <Trash2 className="h-5 w-5" />
                  Danger Zone
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="font-medium text-red-700">Delete Account</p>
                    <p className="text-sm text-red-600 mb-3">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                    <Button variant="destructive" size="sm">
                      Delete Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
