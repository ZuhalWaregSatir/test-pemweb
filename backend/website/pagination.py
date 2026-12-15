from rest_framework.pagination import PageNumberPagination


class BeritaPagination(PageNumberPagination):
    page_size = 6
    page_size_query_param = None
    max_page_size = 6
