import type { Article, Category } from '../types';

export const categories: Category[] = [
    { id: 'windows', name: 'Windows', icon: 'monitor' },
    { id: 'printer', name: 'Printer & Scanner', icon: 'printer' },
    { id: 'network', name: 'Network', icon: 'network' },
    { id: 'wifi', name: 'Wi-Fi', icon: 'wifi' },
    { id: 'microsoft-365', name: 'Microsoft 365', icon: 'mail' },
    { id: 'ad-gpo', name: 'AD / GPO', icon: 'shield' },
    { id: 'server', name: 'Server', icon: 'server' },
    { id: 'hardware', name: 'Hardware', icon: 'cpu' },
    { id: 'firewall', name: 'Firewall', icon: 'shield-check' },
    { id: 'internal-applications', name: 'Internal Apps', icon: 'app-window' },
    { id: 'digital-signage', name: 'Digital Signage', icon: 'monitor-play' },
    { id: 'cctv', name: 'CCTV', icon: 'camera' },
    { id: 'virtualization', name: 'Virtualization', icon: 'layers' },
    { id: 'security', name: 'Security', icon: 'lock' },
    { id: 'other', name: 'Other', icon: 'layout-grid' }
];

export const articles: Article[] = [

    // ===================================
    // PRINTER
    // ===================================

    {
        id: 'KB-001',

        title: 'Printer Offline – Không in được',

        category: 'printer',

        minutes: 5,

        symptoms: 'Máy in hiển thị Offline hoặc tài liệu bị kẹt trong hàng đợi.',

        keywords: 'máy in printer hp ricoh spooler offline driver',

        escalation: 'Nếu vẫn lỗi, kiểm tra driver và chuyển cho người phụ trách máy in.',

        steps: [
            {
                title: 'Kiểm tra kết nối mạng',

                description:
                    'Mở CMD trên máy người dùng. Thay PRINTER_IP bằng địa chỉ IP thực tế của máy in.',

                commands: [
                    'ping PRINTER_IP'
                ],

                expected:
                    'Máy in phản hồi nếu ICMP được cho phép.',

                failure:
                    'Kiểm tra dây LAN, IP, VLAN và kết nối TCP đến cổng in.'
            },

            {
                title: 'Kiểm tra Print Spooler',

                description:
                    'Mở Command Prompt và kiểm tra trạng thái dịch vụ in.',

                commands: [
                    'sc query spooler'
                ],

                expected:
                    'STATE: 4 RUNNING'
            },

            {
                title: 'Restart Print Spooler',

                description:
                    'Nếu dịch vụ bị treo, mở CMD với quyền Administrator và khởi động lại dịch vụ.',

                commands: [
                    'net stop spooler',
                    'net start spooler'
                ],

                expected:
                    'Print Spooler khởi động thành công.',

                warning:
                    'Thao tác có thể ảnh hưởng các tác vụ in đang thực hiện.'
            },

            {
                title: 'Kiểm tra Printer Port',

                description:
                    'Mở Printer Properties → Ports. Đối chiếu địa chỉ IP của máy in.',

                expected:
                    'Printer Port trỏ đúng địa chỉ IP.'
            },

            {
                title: 'Print Test Page',

                description:
                    'Mở Printer Properties và chọn Print Test Page.',

                expected:
                    'Trang kiểm tra được in thành công.'
            }
        ]
    },

    // ===================================
    // WI-FI
    // ===================================

    {
        id: 'KB-002',

        title: 'Intel Wi-Fi AX201 – Code 43',

        category: 'wifi',

        minutes: 10,

        symptoms:
            'Wi-Fi biến mất hoặc Device Manager báo Code 10, Code 43.',

        keywords:
            'intel ax201 wifi code 10 43 driver mất mạng',

        escalation:
            'Nếu lỗi tái diễn, kiểm tra driver, firmware hoặc phần cứng.',

        steps: [
            {
                title: 'Kiểm tra Device Manager',

                description:
                    'Mở Device Manager → Network adapters → Intel Wi-Fi → Properties.',

                expected:
                    'Xác định được mã lỗi trong Device Status.'
            },

            {
                title: 'Restart máy tính',

                description:
                    'Lưu công việc đang làm, khởi động lại Windows và kiểm tra Wi-Fi.',

                expected:
                    'Adapter xuất hiện và không còn báo lỗi.'
            },

            {
                title: 'Kiểm tra Driver',

                description:
                    'Chuẩn bị driver chính hãng đúng model thiết bị trước khi thực hiện cài lại driver.',

                expected:
                    'Wi-Fi hoạt động bình thường.'
            }
        ]
    },

    // ===================================
    // NETWORK
    // ===================================

    {
        id: 'KB-003',

        title: 'Không ping được Management VLAN',

        category: 'network',

        minutes: 8,

        symptoms:
            'Không thể truy cập địa chỉ IP quản trị Cisco Switch.',

        keywords:
            'cisco switch vlan 99 ping gateway svi trunk',

        escalation:
            'Chuyển cho Network Administrator nếu cần thay đổi routing hoặc ACL.',

        steps: [
            {
                title: 'Kiểm tra SVI',

                description:
                    'Đăng nhập Switch bằng tài khoản được cấp quyền và kiểm tra trạng thái interface VLAN.',

                commands: [
                    'show ip interface brief'
                ],

                expected:
                    'Management VLAN ở trạng thái up/up.'
            },

            {
                title: 'Kiểm tra VLAN và Trunk',

                description:
                    'Kiểm tra VLAN quản trị có tồn tại và được phép trên trunk hay không.',

                commands: [
                    'show vlan brief',
                    'show interfaces trunk'
                ],

                expected:
                    'Management VLAN được chuyển tiếp đúng.'
            },

            {
                title: 'Kiểm tra Routing',

                description:
                    'Kiểm tra routing table và đối chiếu default gateway với thiết kế mạng.',

                commands: [
                    'show ip route'
                ],

                expected:
                    'Có đường định tuyến phù hợp.',

                warning:
                    'Không thay đổi cấu hình production nếu chưa được phê duyệt.'
            }
        ]
    },

    // ===================================
    // MICROSOFT 365
    // ===================================

    {
        id: 'KB-004',

        title: 'Outlook không gửi được email',

        category: 'microsoft-365',

        minutes: 5,

        symptoms:
            'Email bị kẹt trong Outbox hoặc Outlook bị disconnected.',

        keywords:
            'outlook exchange microsoft 365 mail smtp outbox',

        escalation:
            'Ghi nhận mã lỗi và chuyển Microsoft 365 Administrator.',

        steps: [
            {
                title: 'Kiểm tra kết nối',

                description:
                    'Kiểm tra Internet và đăng nhập Outlook trên Web.',

                expected:
                    'Mailbox có thể truy cập bình thường.'
            },

            {
                title: 'Kiểm tra Work Offline',

                description:
                    'Trong Outlook classic, chọn Send/Receive và kiểm tra Work Offline.',

                expected:
                    'Outlook kết nối Online.'
            },

            {
                title: 'Kiểm tra Outbox',

                description:
                    'Kiểm tra file đính kèm và thử gửi email không có file đính kèm.',

                expected:
                    'Email được gửi thành công.'
            }
        ]
    },

    // ===================================
    // ACTIVE DIRECTORY
    // ===================================

    {
        id: 'KB-005',

        title: 'Domain Account bị khóa',

        category: 'ad-gpo',

        minutes: 3,

        symptoms:
            'Người dùng không thể đăng nhập Windows bằng Domain Account.',

        keywords:
            'active directory domain account locked password user',

        escalation:
            'Nếu tài khoản liên tục bị khóa, kiểm tra nguồn xác thực thất bại.',

        steps: [
            {
                title: 'Xác minh người dùng',

                description:
                    'Xác minh danh tính theo quy trình IT và ghi nhận thông báo lỗi.',

                expected:
                    'Xác định đúng tài khoản cần hỗ trợ.'
            },

            {
                title: 'Kiểm tra Active Directory',

                description:
                    'Mở Active Directory Users and Computers với quyền được cấp. Kiểm tra trạng thái tài khoản.',

                expected:
                    'Xác định tài khoản có bị lockout hay không.'
            },

            {
                title: 'Xử lý tài khoản',

                description:
                    'Nếu tài khoản bị khóa, thực hiện unlock theo quy trình được phê duyệt.',

                expected:
                    'Người dùng đăng nhập thành công.'
            }
        ]
    },

    // ===================================
    // DIGITAL SIGNAGE
    // ===================================

    {
        id: 'KB-006',

        title: 'Digital Signage mất nội dung hiển thị',

        category: 'digital-signage',

        minutes: 5,

        symptoms:
            'Màn hình Standee hoặc EndBank không hiển thị nội dung đúng lịch.',

        keywords:
            'digital signage standeeh standeev endbank schedule publish',

        escalation:
            'Kiểm tra trạng thái player và chuyển người phụ trách Digital Signage.',

        steps: [
            {
                title: 'Kiểm tra Player',

                description:
                    'Xác định màn hình bị lỗi và kiểm tra thiết bị Player có Online hay không.',

                expected:
                    'Player đang hoạt động.'
            },

            {
                title: 'Mở Digital Signage',

                description:
                    'Đăng nhập hệ thống Digital Signage và chọn Schedule.',

                expected:
                    'Truy cập được danh sách Schedule.'
            },

            {
                title: 'Save and Publish',

                description:
                    'Kiểm tra lịch StandeeV, StandeeH và EndBank. Save and Publish lại lịch đã được phê duyệt nếu cần.',

                expected:
                    'Màn hình hiển thị nội dung bình thường.'
            }
        ]
    },

    // ===================================
    // WINDOWS
    // ===================================

    {
        id: 'KB-007',

        title: 'Windows khởi động chậm',

        category: 'windows',

        minutes: 5,

        symptoms:
            'Windows mất nhiều thời gian để khởi động và mở ứng dụng.',

        keywords:
            'windows startup slow boot performance task manager',

        escalation:
            'Kiểm tra tình trạng ổ đĩa và nhật ký hệ thống.',

        steps: [
            {
                title: 'Kiểm tra Startup Apps',

                description:
                    'Mở Task Manager → Startup Apps và ghi nhận các ứng dụng có tác động cao.',

                expected:
                    'Xác định ứng dụng cần kiểm tra.'
            },

            {
                title: 'Kiểm tra tài nguyên',

                description:
                    'Mở Task Manager → Processes. Kiểm tra CPU, RAM và Disk.',

                expected:
                    'Xác định nguyên nhân tài nguyên quá tải.'
            }
        ]
    },

    // ===================================
    // LAN
    // ===================================

    {
        id: 'KB-008',

        title: 'Máy tính không nhận mạng LAN',

        category: 'network',

        minutes: 5,

        symptoms:
            'Đã cắm dây mạng nhưng không truy cập được hệ thống.',

        keywords:
            'lan ethernet dhcp ip dns gateway mạng dây',

        escalation:
            'Ghi nhận IP, switch port và VLAN để chuyển Network Administrator.',

        steps: [
            {
                title: 'Kiểm tra dây LAN',

                description:
                    'Kiểm tra dây mạng và trạng thái Link trên cổng mạng.',

                expected:
                    'Ethernet báo Connected.'
            },

            {
                title: 'Kiểm tra địa chỉ IP',

                description:
                    'Mở CMD và kiểm tra IP Address, Subnet Mask, Gateway.',

                commands: [
                    'ipconfig /all'
                ],

                expected:
                    'Địa chỉ IP đúng với VLAN đang sử dụng.'
            },

            {
                title: 'Kiểm tra Gateway và DNS',

                description:
                    'Thay GATEWAY_IP và HOSTNAME bằng thông tin thực tế rồi chạy lệnh kiểm tra.',

                commands: [
                    'ping GATEWAY_IP',
                    'nslookup HOSTNAME'
                ],

                expected:
                    'Gateway phản hồi nếu cho phép ICMP và DNS phân giải đúng.'
            }
        ]
    }
];