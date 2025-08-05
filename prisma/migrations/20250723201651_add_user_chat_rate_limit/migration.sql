-- CreateTable
CREATE TABLE "UserChatRateLimit" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserChatRateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserChatRateLimit_userId_key" ON "UserChatRateLimit"("userId");

-- AddForeignKey
ALTER TABLE "UserChatRateLimit" ADD CONSTRAINT "UserChatRateLimit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
