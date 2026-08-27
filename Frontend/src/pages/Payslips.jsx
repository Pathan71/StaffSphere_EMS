import React, { useCallback, useEffect, useState } from 'react'
import Loading from '../components/Loading'
import PayslipList from '../components/payslip/PayslipList'
import GeneratePayslipForm from '../components/payslip/GeneratePayslipForm'
import { useAuth } from "../context/AuthContext"
import api from '../api/axios'
import toast from 'react-hot-toast'

const Payslips = () => {

  const [payslips, setPayslips] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)

  const { user } = useAuth()
  const isAdmin = user?.role === "ADMIN";

  const fetchPayslips = useCallback(async () => {
    try {
      setLoading(true)

      const res = await api.get('/payslips')

      setPayslips(
        Array.isArray(res.data?.data)
          ? res.data?.data
          : []
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message)

      setPayslips([]);

    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPayslips()
  }, [fetchPayslips])

  useEffect(() => {
    if (!isAdmin) return;

    const fetchEmployees = async () => {
      try {
        const res = await api.get("/employees");

        const employeeData = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        setEmployees(
          employeeData.filter(
            (employee) => !employee.isDeleted
          )
        );

      } catch (err) {
        console.error(
          "Fetch employees error:",
          err.response?.data || err
        );

        toast.error(
          err.response?.data?.message ||
          "Failed to fetch employees"
        );
      }
    };

    fetchEmployees();
  }, [isAdmin]);

  if (loading) return <Loading />

  return (
    <div className='animate-fade-in'>
      <div className='flex flex-col sm:flex-row items-start justify-between sm:items-center gap-4 mb-8'>
        <div>
          <h1 className='page-title'>Payslips</h1>
          <p className='page-subtitle'>
            {isAdmin ? "Generate and message employee payslips" : "Your payslips history"}
          </p>
        </div>
        {isAdmin &&
          <GeneratePayslipForm
            employees={employees}
            onSuccess={fetchPayslips}
          />
        }
      </div>

      <PayslipList
        payslips={payslips}
        isAdmin={isAdmin}
      />

    </div>
  )
}

export default Payslips