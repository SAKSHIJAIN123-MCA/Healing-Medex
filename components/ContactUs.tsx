"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/app/hooks/use-toast";

const defaultContactInfo = [
  {
    _id: "address1",
    type: "address",
    title: "Visit Us",
    content: {
      line1: "123 Rabhas Enterprises, Suite 100",
      line2: "Gwalior",
      line3: "India",
      mapUrl: "https://maps.google.com",
    },
    icon: "MapPin",
    order: 1,
  },
  {
    _id: "phone1",
    type: "phone",
    title: "Call Us",
    content: {
      "Customer Service": "+91 123 456 7890",
      "Order Support": "+91 123 456 7891",
    },
    icon: "Phone",
    order: 2,
  },
  {
    _id: "email1",
    type: "email",
    title: "Email Us",
    content: {
      "General Inquiries": "info@yourrabhasenterprises.com",
      "Customer Support": "support@rabhasenterprises.com",
    },
    icon: "Mail",
    order: 3,
  },
  {
    _id: "hours1",
    type: "hours",
    title: "Business Hours",
    content: {
      "Monday - Friday": "10:00 AM - 7:00 PM",
      Saturday: "11:00 AM - 6:00 PM",
      Sunday: "Closed",
    },
    icon: "Clock",
    order: 4,
  },
];

const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case "MapPin":
      return <MapPin className="h-6 w-6 text-[#885204]" />;
    case "Phone":
      return <Phone className="h-6 w-6 text-[#885204]" />;
    case "Mail":
      return <Mail className="h-6 w-6 text-[#885204]" />;
    case "Clock":
      return <Clock className="h-6 w-6 text-[#885204]" />;
    default:
      return <MessageSquare className="h-6 w-6 text-[#885204]" />;
  }
};

const renderContactCard = (item: any) => {
  const commonClasses =
    "bg-white rounded-2xl shadow-md p-6 border border-blue-100  hover:border-blue-300  transition-colors";

  const iconWrapper =
    "w-12 h-12 rounded-full bg-blue-100  flex items-center justify-center mb-4";

  switch (item.type) {
    case "address":
      return (
        <div key={item._id} className={commonClasses}>
          <div className={iconWrapper}>
            {getIconComponent(item.icon)}
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-900 ">
            {item.title}
          </h3>
          <address className="not-italic text-gray-600 ">
            {item.content.line1}
            <br />
            {item.content.line2}
            <br />
            {item.content.line3}
          </address>
          <Link
            href={item.content.mapUrl || "#"}
            target="_blank"
            className="inline-flex items-center text-[#885204]  font-medium mt-3 hover:text-blue-700 "
          >
            Get directions
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
      );

    case "phone":
    case "email":
      return (
        <div key={item._id} className={commonClasses}>
          <div className={iconWrapper}>
            {getIconComponent(item.icon)}
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-900 ">
            {item.title}
          </h3>
          {Object.entries(item.content as Record<string, string>).map(
            ([key, value], index) => (
              <div key={index} className="mb-2">
                <p className="text-gray-600  mb-1">{key}:</p>
                <Link
                  href={
                    item.type === "phone" ? `tel:${value}` : `mailto:${value}`
                  }
                  className="text-lg font-medium text-[#885204]  hover:text-blue-700  break-all"
                >
                  {value}
                </Link>
              </div>
            )
          )}
        </div>
      );

    case "hours":
      return (
        <div key={item._id} className={commonClasses}>
          <div className={iconWrapper}>
            {getIconComponent(item.icon)}
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-900 ">
            {item.title}
          </h3>
          <div className="space-y-2 text-gray-600 ">
            {Object.entries(item.content as Record<string, string>).map(
              ([day, hours], index) => (
                <div key={index} className="flex justify-between">
                  <span>{day}:</span>
                  <span className="font-medium">{hours}</span>
                </div>
              )
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
};

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const [contactInfo, setContactInfo] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch contact info from API
  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const response = await fetch("/api/contact-info");
        if (response.ok) {
          const data = await response.json();
          setContactInfo(data);
        } else {
          console.error("Failed to fetch contact information");
        }
      } catch (error) {
        console.error("Error fetching contact information:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchContactInfo();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!privacyChecked) {
      useToast().toast({
        title: "Please agree to the Privacy Policy",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    setFeedbackMessage("");

    try {
      const res = await fetch("/api/contact-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFeedbackMessage("Your message has been sent successfully.");
        setFormData({
          name: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });
        setPrivacyChecked(false);
      } else {
        setFeedbackMessage("Failed to send message. Please try again.");
      }
    } catch (error) {
      setFeedbackMessage("An error occurred. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  };

  const displayContactInfo =
    !loading && contactInfo.length > 0 ? contactInfo : defaultContactInfo;

  return (
    <div className="w-full bg-white py-10 sm:py-12 px-4 sm:px-6 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 sm:gap-12 items-stretch">
        {/* Left Side - Dynamic Contact Info */}
        <div className="lg:w-1/2 w-full space-y-6 flex flex-col">
          {displayContactInfo.map((item) => renderContactCard(item))}
        </div>
        {/* Right Side - Contact Form */}
        <div className="lg:w-1/2 w-full bg-white  rounded-2xl shadow-md border border-blue-100  p-6 flex flex-col gap-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#885204]  mb-9">
              Get In Touch With Our Team
            </h2>
            <p className="text-gray-700  mb-11 text-sm sm:text-base">
              Need Help? Our team is here to assist you with any questions or
              support you need. Reach out to us anytime — we're just a message
              away.
            </p>
            <form className="space-y-10" onSubmit={handleSubmit}>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Name *"
                required
                className="w-full bg-blue-50  text-gray-900  p-3 border border-gray-200 rounded text-sm sm:text-base"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Email *"
                required
                className="w-full bg-blue-50 text-gray-900 p-3 border border-gray-200 rounded text-sm sm:text-base"
              />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="Phone number *"
                required
                className="w-full bg-blue-50 text-gray-900  p-3 border border-gray-200  rounded text-sm sm:text-base"
              />
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Subject *"
                required
                className="w-full bg-blue-50 text-gray-900  p-3 border border-gray-200 rounded text-sm sm:text-base"
              />
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                placeholder="Message *"
                required
                rows={5}
                className="w-full bg-blue-50 text-gray-900 p-3 border border-gray-200 rounded text-sm sm:text-base"
              />
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={privacyChecked}
                  onChange={(e) => setPrivacyChecked(e.target.checked)}
                  className="accent-[#885204]"
                />
                <span className="text-sm text-gray-600 ">
                  I agree to the{" "}
                  <Link
                    href="/privacy"
                    className="text-[#885204]  underline"
                  >
                    Privacy Policy
                  </Link>
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#885204] hover:bg-blue-600 text-white px-6 py-4 rounded uppercase tracking-wide text-sm cursor-pointer"
              >
                {submitting ? "Sending..." : "Send"}
              </button>
              {feedbackMessage && (
                <p className="text-sm text-[#885204]  mt-2">
                  {feedbackMessage}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
