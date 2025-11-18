import { CommissionRequest } from "@/types/CommissionRequest"

// Sample commission request data for requests after first approval (pending final confirmation)
export const firstApprovedCommissionRequests: CommissionRequest[] = [
  {
    _id: "66f123456789abcd12345680",
    agreementId: {
      id: "66f987654321dcba87654323",
      totalBeforeDiscount: 6000000,
      buyerId: {
        _id: "66f555666777888999aaabbd",
        lastName: "Jayawardena",
        fullName: "Priyanka Jayawardena",
        email: "priyanka@example.com",
        mobile: "+94771234571",
        address: "789 Ocean View, Galle",
        nic: "456789123V"
      },
      lotIds: [{
        _id: "66f444333222111000fffeg1",
        lotNumber: "Lot 23",
        size: 18,
        listingPrice: 3600000,
        pricePerPerch: 200000,
        status: "reserved",
        id: "66f444333222111000fffeg1"
      }],
      siteId: {
        _id: "66f111222333444555666779",
        name: "Ocean Breeze",
        address: "456 Coastal Road, Galle",
        deedDate: "2024-03-10",
        deedNumber: "D-2024-003",
        lawyerName: "Mr. S.T. Ranasinghe",
        planNumber: "P-2024-003",
        planDate: "2024-03-05",
        surveyorName: "Eng. M.N. Perera",
        id: "66f111222333444555666779"
      },
      advancedPayment: 600000,
      discountPercentage: 2,
      discountAmount: 120000,
      totalPayment: 5880000,
      downPayment: 1200000,
      installments: [],
      status: "Reserved" as const,
      createdBy: {
        id: "66f999aaabbbcccdddeee111",
        _id: "66f999aaabbbcccdddeee111",
        name: "Nimal Perera"
      },
      createdAt: "2025-03-10T11:30:00Z"
    },
    commission: [
      {
        user: "66f999aaabbbcccdddeee111",
        commissionPercentage: 2.0
      },
      {
        user: "66f888777666555444333222",
        commissionPercentage: 1.8
      }
    ],
    createdBy: {
      id: "66f999aaabbbcccdddeee111",
      name: "Nimal Perera",
      email: "nimal@sevenseas.com",
      role: "sales_executive",
      lastActive: "2025-10-08T12:00:00Z",
      contactNumber: "+94771234571"
    },
    isApproved: false,
    commissionTotalPercentageInRequest: 3.8,
    status: "pending",
    message: "Awaiting final approval confirmation",
    createdAt: "2025-10-05T11:30:00Z",
    updatedAt: "2025-10-06T09:15:00Z"
  },
  {
    _id: "66f123456789abcd12345681",
    agreementId: {
      id: "66f987654321dcba87654324",
      totalBeforeDiscount: 4500000,
      buyerId: {
        _id: "66f555666777888999aaabbf",
        lastName: "Wickramasinghe",
        fullName: "Ruwan Wickramasinghe",
        email: "ruwan@example.com",
        mobile: "+94771234572",
        address: "321 Hill View, Matara",
        nic: "789123456V"
      },
      lotIds: [{
        _id: "66f444333222111000fffeg2",
        lotNumber: "Lot 08",
        size: 12,
        listingPrice: 2400000,
        pricePerPerch: 200000,
        status: "reserved",
        id: "66f444333222111000fffeg2"
      }],
      siteId: {
        _id: "66f111222333444555666780",
        name: "Hill Paradise",
        address: "654 Mountain Road, Matara",
        deedDate: "2024-04-15",
        deedNumber: "D-2024-004",
        lawyerName: "Ms. R.D. Amarasinghe",
        planNumber: "P-2024-004",
        planDate: "2024-04-10",
        surveyorName: "Eng. P.Q. Silva",
        id: "66f111222333444555666780"
      },
      advancedPayment: 450000,
      discountPercentage: 4,
      discountAmount: 180000,
      totalPayment: 4320000,
      downPayment: 900000,
      installments: [],
      status: "Reserved" as const,
      createdBy: {
        id: "66f888777666555444333222",
        _id: "66f888777666555444333222",
        name: "Sunil Fernando"
      },
      createdAt: "2025-04-15T14:20:00Z"
    },
    commission: [
      {
        user: "66f888777666555444333222",
        commissionPercentage: 2.5
      },
      {
        user: "66f777666555444333222111",
        commissionPercentage: 1.0
      }
    ],
    createdBy: {
      id: "66f888777666555444333222",
      name: "Sunil Fernando",
      email: "sunil@sevenseas.com",
      role: "assistant_sales_manager",
      lastActive: "2025-10-08T13:00:00Z",
      contactNumber: "+94771234572"
    },
    isApproved: false,
    commissionTotalPercentageInRequest: 3.5,
    status: "pending",
    message: "Ready for final approval confirmation",
    createdAt: "2025-10-06T14:20:00Z",
    updatedAt: "2025-10-07T10:45:00Z"
  }
]

// Sample commission request data for fully approved requests
export const approvedCommissionRequests: CommissionRequest[] = [
  {
    _id: "66f123456789abcd12345678",
    agreementId: {
      id: "66f987654321dcba87654321",
      totalBeforeDiscount: 5000000,
      buyerId: {
        _id: "66f555666777888999aaabbb",
        lastName: "Perera",
        fullName: "Dinesh Perera",
        email: "dinesh@example.com",
        mobile: "+94771234567",
        address: "123 Main Street, Colombo",
        nic: "123456789V"
      },
      lotIds: [{
        _id: "66f444333222111000fffeee",
        lotNumber: "Lot 01",
        size: 15,
        listingPrice: 3000000,
        pricePerPerch: 200000,
        status: "sold",
        id: "66f444333222111000fffeee"
      }],
      siteId: {
        _id: "66f111222333444555666777",
        name: "Green Valley",
        address: "123 Main Street, Colombo",
        deedDate: "2024-01-15",
        deedNumber: "D-2024-001",
        lawyerName: "Mr. K.P. Silva",
        planNumber: "P-2024-001",
        planDate: "2024-01-10",
        surveyorName: "Eng. A.B. Fernando",
        id: "66f111222333444555666777"
      },
      advancedPayment: 500000,
      discountPercentage: 5,
      discountAmount: 250000,
      totalPayment: 4750000,
      downPayment: 1000000,
      installments: [],
      status: "Completed" as const,

      createdBy: {
        id: "66f888999aaabbbcccdddeee",
        _id: "66f888999aaabbbcccdddeee",
        name: "Samantha Silva"
      },

      createdAt: "2025-01-15T10:30:00Z"
    },
    commission: [
      {
        user: "66f888999aaabbbcccdddeee",
        commissionPercentage: 2.5
      },
      {
        user: "66f777888999aaabbbcccddd",
        commissionPercentage: 1.5
      }
    ],
    createdBy: {
      id: "66f888999aaabbbcccdddeee",
      name: "Samantha Silva",
      email: "samantha@sevenseas.com",
      role: "sales_manager",
      lastActive: "2025-10-08T10:00:00Z",
      contactNumber: "+94771234568"
    },
    isApproved: true,
    commissionTotalPercentageInRequest: 4.0,
    status: "approved",
    message: "Commission request approved after review. All documentation verified.",
    createdAt: "2025-10-01T10:30:00Z",
    updatedAt: "2025-10-02T14:15:00Z"
  },
  {
    _id: "66f123456789abcd12345679",
    agreementId: {
      id: "66f987654321dcba87654322",
      totalBeforeDiscount: 7500000,
      buyerId: {
        _id: "66f555666777888999aaabbc",
        lastName: "Fernando",
        fullName: "Rajitha Fernando",
        email: "rajitha@example.com",
        mobile: "+94771234569",
        address: "456 Park Avenue, Kandy",
        nic: "987654321V"
      },
      lotIds: [{
        _id: "66f444333222111000fffeff",
        lotNumber: "Lot 15",
        size: 20,
        listingPrice: 4500000,
        pricePerPerch: 225000,
        status: "sold",
        id: "66f444333222111000fffeff"
      }],
      siteId: {
        _id: "66f111222333444555666778",
        name: "Blue Lake Resort",
        address: "789 Lake View Road, Kandy",
        deedDate: "2024-02-20",
        deedNumber: "D-2024-002",
        lawyerName: "Ms. N.R. Jayasuriya",
        planNumber: "P-2024-002",
        planDate: "2024-02-15",
        surveyorName: "Eng. C.D. Wickramasinghe",
        id: "66f111222333444555666778"
      },
      advancedPayment: 750000,
      discountPercentage: 3,
      discountAmount: 225000,
      totalPayment: 7275000,
      downPayment: 1500000,
      installments: [],
      status: "Completed" as const,

      createdBy: {
        id: "66f777888999aaabbbcccddd",
        _id: "66f777888999aaabbbcccddd",
        name: "Kasun Mendis"
      },

      createdAt: "2025-02-20T09:45:00Z"
    },
    commission: [
      {
        user: "66f777888999aaabbbcccddd",
        commissionPercentage: 3.0
      },
      {
        user: "66f666777888999aaabbbccc",
        commissionPercentage: 2.0
      }
    ],
    createdBy: {
      id: "66f777888999aaabbbcccddd",
      name: "Kasun Mendis",
      email: "kasun@sevenseas.com",
      role: "sales_executive",
      lastActive: "2025-10-08T11:00:00Z",
      contactNumber: "+94771234570"
    },
    isApproved: true,
    commissionTotalPercentageInRequest: 5.0,
    status: "approved",
    message: "Excellent performance on this deal. Commission approved with bonus consideration.",
    createdAt: "2025-10-03T09:45:00Z",
    updatedAt: "2025-10-04T16:20:00Z"
  }
]