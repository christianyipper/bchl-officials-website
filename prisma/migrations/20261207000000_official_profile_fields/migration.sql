-- AlterTable
ALTER TABLE "Official" ADD COLUMN     "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "debut" DATE,
ADD COLUMN     "hometown" TEXT;
