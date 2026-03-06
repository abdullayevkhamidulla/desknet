import SubpageLayout from '@/components/subpage-layout'
import { UserPlus } from 'lucide-react'

export default function AddRemoveUsersLoading() {
  return (
    <SubpageLayout 
      title="Add / Remove Users" 
      description="Manage team members who have access to this client portal" 
      icon={<UserPlus size={20} className="text-teal-600" />} 
      parentHref="/client/team" 
      parentLabel="User Management"
    >
      {/* Action bar skeleton */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="w-full sm:w-72 h-10 bg-gray-200 rounded-lg animate-pulse" />
        <div className="w-32 h-10 bg-teal-200 rounded-lg animate-pulse" />
      </div>

      {/* Members list skeleton */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b border-gray-100">
          <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
        </div>
        <div className="divide-y divide-gray-50">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse mb-2" />
                  <div className="h-3 w-48 bg-gray-100 rounded animate-pulse" />
                </div>
              </div>
              <div className="w-20 h-6 bg-gray-200 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </SubpageLayout>
  )
}
