import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function Loading() {
  return (
    <div className="container py-10">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div>
            <Skeleton className="h-8 w-[250px]" />
            <Skeleton className="h-4 w-[180px] mt-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-[180px]" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Skeleton className="h-4 w-[80px]" />
                  <Skeleton className="h-5 w-[100px] mt-1" />
                </div>
                <div>
                  <Skeleton className="h-4 w-[80px]" />
                  <Skeleton className="h-5 w-[100px] mt-1" />
                </div>
              </div>

              <div>
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-5 w-[150px] mt-1" />
              </div>

              <div>
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-5 w-[120px] mt-1" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-[180px]" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-5 w-[200px] mt-1" />
              </div>

              <div>
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-5 w-[150px] mt-1" />
              </div>

              <div>
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-5 w-full mt-1" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
